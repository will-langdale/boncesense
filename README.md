# Boncesense

A local party guessing game built with Phaser 3, strict TypeScript, Bun 1.5.0 and Vite.

Run `bun install --frozen-lockfile` and `bun run dev`. In landscape, face the screen
toward your teammates. They give clues while you guess. Tap Pass or Got it,
or use the left and right arrows. After eight cards, press right to replay.
The browser saves your best score in localStorage under `boncesense.best`.

- `bun test` checks scoring persistence.
- `bun run check` checks types.
- `bun run build` checks types and builds static files into docs/.
- `bun run preview` serves the production build locally.

## GitHub Pages

Choose **Settings → Pages → Deploy from a branch → main → /docs**.
Run `bun run build` before committing game changes and include the generated
`docs/` files in your pull request. GitHub Actions checks tests and verifies
the committed site matches the build. Require the `build` check and a pull
request in main's protection rules. Pages publishes the merged site.
