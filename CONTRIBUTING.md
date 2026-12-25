# Contributing to Boncesense

## Local development

Boncesense is built with Phaser 3, strict TypeScript, Bun 1.5.0 and Vite.

```sh
bun install --frozen-lockfile
bun run dev
```

## Checks

- `bun test` checks round timing, deck cycling, word-list integrity and scoring persistence.
- `bun run check` checks types.
- `bun run build` checks types and builds static files into dist/.
- `bun run preview` serves the production build locally.
- `bun run test:e2e` runs the browser suite used by CI. It covers representative
  rounds, touch, keyboard, tilt, sound, settings, and calibration.
  Bun tests check catalogue integrity, locale support, and deck cycling.

Build with `bun run build` and rerun the browser suite against that build until
the app changes. Install Chromium once with `bunx playwright install chromium`,
or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to an installed browser. Chromium is
the default. To test another engine, install it with Playwright
and set `PLAYWRIGHT_BROWSER` to `firefox` or `webkit`. In Cloud, use
`PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium bun run test:e2e`
when Chromium is available at that path.

CI builds once on Ubuntu. Each matrix job tests that same build with the full
suite in Chromium and Firefox on Ubuntu, WebKit on macOS, or Chromium on Windows.
All jobs run to completion even if another browser fails.

### Screen wake lock

The WebKit wake lock test uses an iPhone viewport and touch input.
The test simulates the Wake Lock API. To verify actual screen behavior, set
Auto-Lock to 30 seconds on an iPhone with Low Power Mode off. Open the HTTPS
site in Safari, enable Keep screen awake, and leave a 60-second round untouched
past 30 seconds. Repeat after switching apps and returning. Check that disabling
the option allows normal Auto-Lock. Restore the original phone settings afterward.

## Issues

Choose one label from **Labels** in the GitHub issue sidebar.

| Type | GitHub label | Use for |
| --- | --- | --- |
| Feature | `enhancement` | New player-facing functionality or improvements to existing behavior |
| Bug | `bug` | Existing behavior that fails or regresses |
| Chore | `chore` | Maintenance, developer tooling, or a time-boxed investigation |

## Adding word lists

Add a stable, untranslated ID to `src/word-lists/decks.ts` with its topic and
clue mode. Players can filter by topic and clue mode independently in the picker.

Add that ID to the matching subject file in `src/word-lists/en-GB/` with a
display name and prompt arrays for Easy, Medium and Hard. A deck can override
the locale’s standard clue instruction. Register a new subject file and its
topic label in the locale’s `index.ts`. Each round shuffles a copy of the
selected prompt array.

Keep the deck title short and easy to scan in the mobile picker. Remove
repeated words where the meaning is clear, as in **Board & Playground Games**.

For another language, create a locale folder with its own labels, instructions
and deck content, then pass the locale tag and content to
`createWordListCatalogue`. Reuse a deck ID when the deck has the same purpose.
Add a new ID for a locale-specific deck with a different purpose. Each locale
can supply its own prompts and difficulty assignments, and the catalogue
includes only decks supplied by that locale. The game currently uses en-GB.

Give these instructions to an LLM when drafting a category. Assume players are British and judge familiarity using British
culture, everyday life and schooling. Produce at least 50 unique, short prompts per difficulty,
aiming for 100. Use common display names, remove aliases and near-duplicates, and check that each prompt has
distinct clues a teammate could give quickly. Return one array per difficulty.

- **Easy** — Choose prompts children up to age ten know from daily life,
  school or stories. For Animals, use names like Cow, Penguin and Butterfly.
- **Medium** — Choose prompts most adults recognise and can describe with a
  few familiar clues. For Animals, use names like Ox, Capybara and Narwhal.
- **Hard** — Choose less familiar names for quiz-loving adults. Each prompt
  should still have a distinctive clue. For Animals, use names like Ibex,
  Shoebill and Pangolin.

Browser play-throughs dealt all 100 prompts from each Animals difficulty
without repeats before reshuffling. That supports keeping the current list
size. Test the difficulty with children and adult groups before adjusting the
audience examples. Move prompts when players consistently need specialist
knowledge or guess them much faster than the rest of the list.

## GitHub Pages

Set **Settings → Pages → Source** to **GitHub Actions**. Keep `dist/` out of Git.
The read-only build workflow runs tests, type checks, builds the game and runs
Chromium before uploading a game artifact. The publisher runs from `main`
and extracts static files without executing the submitted build.

After the first successful build on `main`, open or update a PR and follow
**Play this PR** in its description. Branch names become lowercase slugs with
a PR number to distinguish forks. For example, PR 42 from `feat/touch` uses
`/boncesense/feat-touch-42/`. Treat fork previews as untrusted web content.
They share the Pages origin and browser storage with the main game.

Each publish rebuilds the site from the latest successful main build and
available successful builds for open PRs. Closing or merging a PR removes its
path on the next successful publish. Failed checks leave the previous build
available. Artifacts expire according to repository retention settings.
Main rebuilds monthly. Re-run checks to refresh an expired preview, or run
**Check and deploy game** on main if its artifact is missing.

## Gameplay details

Open **Category** to search word lists by name or filter by topic. **Start Game**
starts a three-second countdown. The final ten seconds have a quickening beat,
and a frog chorus plays when the score appears.

In **Options**, you can change the default 60-second round length, controls and
sound. Landscape play is on by default and rotates the board sideways if the
browser stays in portrait. Fullscreen is optional.

Some browsers ask for motion access when you select **Start Game**. Tilt turns
on automatically when the game receives motion readings, and the **Pass** and
**Got it** buttons hide when those readings are usable. Return the phone to a
steady upright position between tilts. During a round, the gear drawer lets you
change tilt, sound and fullscreen.

The deck reshuffles when you reach the end. Select **Play again** (right arrow)
to reuse the list and round settings or **Change list** (left arrow) to return to
setup. The browser saves your best score in localStorage under
`boncesense.best`.

## Testing tilt with friends

On an HTTPS phone, open **Options** before or after a round. Allow motion access, enable **Tilt controls**, then open **Diagnostics** and choose **Collect calibration data**. The board follows **Landscape play**. The top timer counts down the whole test and the bottom timer resets for each move. Have a friend read each prompt immediately. Repeat naturally if you like, returning upright between moves. In the middle four prompts, look around or act annoyed without deliberately accepting or passing. Stop if uncomfortable. Save the JSON before closing the results. The file includes browser and device details. Share it manually with the person running the test.

For phone verification, try Safari on iOS and Chrome on Android. Check permission denial and retry, portrait and landscape, cancellation, and saving and reopening the file. Confirm ten consecutive five-second windows, including when the phone stays still or moves repeatedly.

Schema 1 uses elapsed milliseconds from the first prompt. Match samples to windows with `startMs <= t < endMs`. Timestamps mark event delivery and prompt changes. They cannot identify the exact instant a player understood or performed a move. Null axes are unavailable, while zero is a real reading.

Each window labels the requested action. A player may perform it zero, one or several times. Files with `repetitionPolicy` set to `optional-return-upright` explicitly invite repeats. Earlier instructions asked for one move, though repeats can still occur.

For analysis, check gaps and axis availability per stream before comparing devices. Replay orientation through `TiltGesture` in src/tilt.ts and compare it with a separate replay of normalized gravity-included Z using the game's 7–13 m/s² magnitude filter. Review individual excursions and returns to upright independently of the detector under test. Flag ambiguous rebounds and movements spanning prompts before scoring. Compare missed, wrong-direction and duplicate answers on deliberate moves against unwanted answers during the middle four windows. Inspect neutral offsets, peak angles, angular speeds and time back upright, including across prompt boundaries. Review late responses with the adjacent window. Compare repeated moves within each recording and validate threshold changes on separate phones.

See [tilt research](research/tilt/README.md) for the detector defaults, calibration data and analysis workflow.

## Sound credits

- [Frog Sound Effects by Frog](https://chillingfrogg.itch.io/frog-sound-effects) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The jumps, landings and individual croaks were trimmed, levelled and converted to mono PCM. Phaser varies their pitch, speed, gain and timing and layers six voices for the finale.
- [Dancing Under the Palm Trees by David KBD, track 07 from Skank the Summer](https://davidkbd.itch.io/skank-the-summer-ska-punk-summer-music-pack) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The original Vorbis audio loops at reduced volume during setup only. The extra .ogv filename suffix was removed.
- [Skank the Summer – Victory, David KBD](https://davidkbd.itch.io/skank-the-summer-ska-punk-summer-music-pack) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Level adjusted and converted to MP3 for the results sting.
- [Applause enthusiastic short some cheering, peridactyloptrix, Freesound #196092](https://freesound.org/people/peridactyloptrix/sounds/196092/). Trimmed, mixed to stereo, faded and converted to MP3.
- Cozy UI & Puzzle SFX Pack (Free Lite) provides the click, notification and cancel tones. Its licence permits use in games and prohibits redistribution as a standalone sound or asset pack.
