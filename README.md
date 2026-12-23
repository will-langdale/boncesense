# 🐸 Boncesense

A local party guessing game built with Phaser 3, strict TypeScript, Bun 1.5.0 and Vite.

Run `bun install --frozen-lockfile` and `bun run dev`. Open Category to search word lists by name or filter by topic. Choose a list and
difficulty, then select Start Game for a three-second countdown before the
first word appears. The final ten seconds have a quickening beat, and a frog
chorus plays when the score appears. Open Options from setup to change the
default 60-second round length, enable tilt or mute sounds. Enable Landscape play
to rotate the board sideways when your browser stays in portrait. Face the screen toward your teammates so
they can give clues while you guess. Tap Pass or Got it, or use the
left and right arrows. With Tilt controls enabled, hold the phone upright against
your forehead, then tilt the screen down for Got it or up for Pass. Return it
briefly to a steady upright position between cards. Pass and Got it hide when the phone reports usable motion readings.
During a round, open the gear drawer to change tilt, sound or fullscreen. The deck reshuffles when you reach the end. When time runs
out, select Play again (right arrow) to reuse the list and round settings, or
Change list (left arrow) to return to setup.
The browser saves your best score in localStorage under `boncesense.best`.

- `bun test` checks round timing, deck cycling and scoring persistence.
- `bun run check` checks types.
- `bun run build` checks types and builds static files into dist/.
- `bun run preview` serves the production build locally.
- `bun run test:e2e` plays rounds across all difficulties in headless Chromium,
  including rotated touch controls under a GitHub Pages-style path. Run
  `bunx playwright install chromium` once and `bun run build` before testing.

## Adding word lists

Add a category in `src/word-lists.ts` with a display name, topic and arrays for Easy,
Medium and Hard. The setup screen uses those entries to populate the category
picker. Each round shuffles a copy of the selected array.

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

Set **Settings → Pages → Source** to **GitHub Actions**. Pull requests run
the `build` check (unit tests, type checking, production build and browser tests). Keep `dist/`
out of Git. On pushes to `main` and manual runs on `main`, the workflow
publishes the successful build to GitHub Pages.

## Sound credits

- [Frog Sound Effects by Frog](https://chillingfrogg.itch.io/frog-sound-effects) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The jumps, landings and individual croaks were trimmed, levelled and converted to mono PCM. Phaser varies their pitch, speed, gain and timing and layers six voices for the finale.
- [Dancing Under the Palm Trees by David KBD, track 07 from Skank the Summer](https://davidkbd.itch.io/skank-the-summer-ska-punk-summer-music-pack) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The original Vorbis audio loops at reduced volume during setup only. The extra .ogv filename suffix was removed.
- [Skank the Summer – Victory, David KBD](https://davidkbd.itch.io/skank-the-summer-ska-punk-summer-music-pack) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Level adjusted and converted to MP3 for the results sting.
- [Applause enthusiastic short some cheering, peridactyloptrix, Freesound #196092](https://freesound.org/people/peridactyloptrix/sounds/196092/). Trimmed, mixed to stereo, faded and converted to MP3.
- Cozy UI & Puzzle SFX Pack (Free Lite) provides the click, notification and cancel tones. Its licence permits use in games and prohibits redistribution as a standalone sound or asset pack.
