import io
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
import pages
from zipfile import ZipFile

from pages import preview_path, select, unpack


class PagesTest(unittest.TestCase):
    def test_reconcile(self):
        def pr(number, repo):
            return dict(number=number, head=dict(repo=dict(id=repo), ref="feat/touch"))

        def run(number, repo, **changes):
            return dict(dict(id=number, run_number=number, run_attempt=1,
                             conclusion="success", event="pull_request",
                             head_repository=dict(id=repo), repository=dict(id=1),
                             head_branch="feat/touch", head_sha=str(number)), **changes)

        runs = [run(1, 1, event="push", head_branch="main"), run(2, 1),
                run(3, 2), run(4, 1), run(5, 1, conclusion="failure"), run(6, 2)]
        artifacts = {(i, f"game-{key}-1"): i for i, key in
                     enumerate(["main", 7, 8, 7, 7, 7], 1)}
        prs = [pr(7, 1), pr(8, 2)]
        builds = select(prs, runs, artifacts)
        self.assertEqual(builds[7][0], 4)
        self.assertEqual(builds[8][0], 3)
        self.assertEqual(preview_path(builds[7][2], 7), "feat-touch-7")
        self.assertEqual(preview_path(builds[8][2], 8), "feat-touch-8")
        self.assertEqual(select(prs[1:], runs, artifacts),
                         {"main": builds["main"], 8: builds[8]})

    def test_archive_isolation(self):
        data = io.BytesIO()
        with ZipFile(data, "w") as archive:
            archive.writestr("../index.html", "overwrite")
        with TemporaryDirectory() as root:
            with self.assertRaises(ValueError):
                unpack(data.getvalue(), Path(root) / "preview")
            self.assertFalse((Path(root) / "index.html").exists())

    def test_refresh_link_preserves_description(self):
        pr = {"number": 7, "head": {"sha": "abc1234"}, "body": "Testing notes"}
        env = {"RESULT": "success", "PAGE_URL": "https://example.org/game/",
               "PREVIEWS": '{"7":["feat-touch-7","abc1234"]}'}
        with patch.dict("os.environ", env), patch("pages.items", return_value=[pr]), \
                patch("pages.api") as update:
            pages.report()
            pr["body"] = update.call_args.args[-1].removeprefix("body=")
            self.assertIn("https://example.org/game/feat-touch-7/", pr["body"])
            self.assertTrue(pr["body"].startswith("Testing notes"))
            pages.report()
            update.assert_called_once()
            pr["head"]["sha"] = "new"
            pages.report()
            self.assertIn("latest commit has not deployed", update.call_args.args[-1])
            self.assertEqual(update.call_args.args[-1].count("Play this PR"), 1)
