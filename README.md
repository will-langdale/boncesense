# 🐸 Boncesense

A local party guessing game built with Phaser 3, strict TypeScript, Bun 1.5.0 and Vite.

Run `bun install --frozen-lockfile` and `bun run dev`. In landscape, face the screen
toward your teammates. They give clues while you guess. Tap Pass or Got it,
or use the left and right arrows. In Options, enable Tilt controls to play
hands-free. With the phone upright against your forehead, tilt the screen
down for Got it or up for Pass. Return it upright between cards. Choose
Start round to deal the first word and begin the 60-second countdown. The deck
reshuffles when you reach the end. When time runs out, tap Play again or press
the right arrow for a fresh round.
The browser saves your best score in localStorage under `boncesense.best`.

- `bun test` checks round timing, deck cycling and scoring persistence.
- `bun run check` checks types.
- `bun run build` checks types and builds static files into dist/.
- `bun run preview` serves the production build locally.
- `bun run test:e2e` plays a timed round in headless Chromium. Run
  `bunx playwright install chromium` once and `bun run build` before testing.

## GitHub Pages

Set **Settings → Pages → Source** to **GitHub Actions**. Pull requests run
the `build` check (unit tests, type checking, production build and browser tests). Keep `dist/`
out of Git. On pushes to `main` and manual runs on `main`, the workflow
publishes the successful build to GitHub Pages.
