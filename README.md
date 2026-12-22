# 🐸 Boncesense

A local party guessing game built with Phaser 3, strict TypeScript, Bun 1.5.0 and Vite.

Run `bun install --frozen-lockfile` and `bun run dev`. In landscape, face the screen
toward your teammates. They give clues while you guess. Tap Pass or Got it,
or use the left and right arrows. After eight cards, press right to replay.
The browser saves your best score in localStorage under `boncesense.best`.

- `bun test` checks scoring persistence.
- `bun run check` checks types.
- `bun run build` checks types and builds static files into dist/.
- `bun run preview` serves the production build locally.

## GitHub Pages

Set **Settings → Pages → Source** to **GitHub Actions**. Pull requests run
the `build` check (tests, type checking and production build). Keep `dist/`
out of Git. On pushes to `main` and manual runs on `main`, the workflow
publishes the successful build to GitHub Pages.
