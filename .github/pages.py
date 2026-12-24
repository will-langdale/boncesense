"""Reconcile GitHub Pages from checked builds on the default branch and open PRs."""
import io
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from zipfile import BadZipFile, ZipFile


def api(path, *args):
    return subprocess.check_output(["gh", "api", f"repos/{os.environ['GITHUB_REPOSITORY']}/{path}", *args])


def items(path, key=None):
    for page in json.loads(api(path, "--paginate", "--slurp")):
        yield from page[key] if key else page


def preview_path(branch, number):
    slug = re.sub("[^a-z0-9]+", "-", branch.lower())[:80].strip("-")
    return f"{slug or 'branch'}-{number}"


def unpack(data, target):
    # Never restore archive links, permissions, or paths outside this build.
    with ZipFile(io.BytesIO(data)) as archive:
        if sum(entry.file_size for entry in archive.infolist()) > 100_000_000:
            raise ValueError("Oversized game")
        for entry in archive.infolist():
            path = Path(entry.filename)
            if path.is_absolute() or any(p.startswith(".") for p in path.parts):
                raise ValueError("Unsafe archive path")
            if entry.is_dir():
                continue
            dest = target / path
            dest.parent.mkdir(parents=True, exist_ok=True)
            with dest.open("xb") as output:
                output.write(archive.read(entry))
    if not (target / "index.html").is_file():
        raise ValueError("Missing game")


def select(prs, runs, artifacts):
    # A fork can choose any artifact name. Bind it to the actual run source.
    sources = {(pr["head"]["repo"]["id"], pr["head"]["ref"]): pr["number"]
               for pr in prs if pr["head"]["repo"]}
    builds = {}
    for run in sorted(runs, key=lambda r: r["run_number"], reverse=True):
        if run["conclusion"] != "success" or not run["head_repository"]:
            continue
        branch = run["head_branch"]
        source = run["head_repository"]["id"]
        if run["event"] == "pull_request":
            key = sources.get((source, branch))
        elif (run["event"] in ("push", "schedule", "workflow_dispatch")
              and branch == "main" and source == run["repository"]["id"]):
            key = "main"
        else:
            continue
        if not key or key in builds:
            continue
        name = f"game-{key}-{run['run_attempt']}"
        artifact = artifacts.get((run["id"], name))
        if artifact:
            builds[key] = (artifact, run["head_sha"], branch)
    return builds


def assemble():
    artifacts = {(a["workflow_run"]["id"], a["name"]): a["id"]
                 for a in items("actions/artifacts?per_page=100", "artifacts")
                 if not a["expired"] and a["name"].startswith("game-") and a.get("workflow_run")}
    runs = items("actions/workflows/pages.yml/runs?per_page=100", "workflow_runs")
    builds = select(items("pulls?state=open&per_page=100"), runs, artifacts)
    site = Path("site")
    main, _, _ = builds.pop("main")
    unpack(api(f"actions/artifacts/{main}/zip"), site)
    previews = {}
    for number, (artifact, sha, branch) in builds.items():
        path = preview_path(branch, number)
        target = site / path
        target.mkdir()
        data = api(f"actions/artifacts/{artifact}/zip")
        try:
            unpack(data, target)
        except (BadZipFile, ValueError, OSError, RuntimeError):
            # A malformed fork artifact must not block publishing main.
            shutil.rmtree(target)
            print(f"::warning::Rejected preview archive for PR {number}")
            continue
        previews[number] = [path, sha]
    with open(os.environ["GITHUB_OUTPUT"], "a") as output:
        print("previews=" + json.dumps(previews), file=output)


def report():
    previews = json.loads(os.environ["PREVIEWS"] or "{}")
    base = os.environ["PAGE_URL"].rstrip("/")
    start, end = "<!-- game-preview:start -->", "<!-- game-preview:end -->"
    for pr in items("pulls?state=open&per_page=100"):
        number = pr["number"]
        preview = previews.get(str(number))
        if os.environ["RESULT"] != "success" or not base:
            status = "Pages deployment failed or was cancelled. Check Actions."
        elif preview:
            path, sha = preview
            status = f"[Play this build]({base}/{path}/) · Deployed `{sha[:7]}`"
            if sha != pr["head"]["sha"]:
                status += " (latest commit has not deployed)"
        else:
            status = "No successful preview yet. Check the build in Actions."
        block = f"{start}\n{status}\n{end}"
        body = pr["body"] or ""
        before, marker, rest = body.partition(start)
        if marker and end in rest:
            updated = before + block + rest.partition(end)[2]
        else:
            updated = body + "\n\n## Play this PR\n\n" + block
        if updated != body:
            api(f"pulls/{number}", "-X", "PATCH", "-f", "body=" + updated)


if __name__ == "__main__":
    {"assemble": assemble, "report": report}[sys.argv[1]]()
