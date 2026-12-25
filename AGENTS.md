# Boncesense design direction

Boncesense is sticker-bomb skate punk. Bonce is a chaotic, fun frog skater, and the game should feel like a sticker-covered deck with DIY skate-zine artwork.

- Use the existing purple walls, warm cream paper, near-black ink, and highlighter lime, hot pink, and yellow accents.
- Give surfaces chunky outlines, hard offset shadows, and occasional crooked stickers, checker tape, halftone dots, or screen-print grain. Keep texture and tilt away from the words players need to read.
- Use Luckiest Guy for punchy display type and Nunito for readable labels and lists. Reuse Bonce's expressive poses and keep banter short, playful, and frog- or skate-flavored.
- Carry the same look through setup, gameplay, dialogs, and the final report card. Keep controls clear, touch-friendly, and readable in portrait and landscape. Pair status colors with explicit labels and respect reduced-motion preferences.

## Testing

- Match coverage to the risk of the change. Use Bun tests for game rules, deck cycling, catalogue integrity, and locale behavior. Exercise meaningful branches and boundaries with representative fixtures.
- Use browser tests for behavior that depends on the browser, such as selecting a deck and playing it, rendering prompts, input and permissions, and saving settings. Choose cases that exercise distinct paths. Animals / Easy covers the default path and Emojis / Hard covers a non-default difficulty with multi-codepoint prompts. Leave a short comment when a fixture's purpose is easy to miss.
- Add coverage for new locales or decks when they introduce a distinct behavior, such as a writing direction or a custom clue instruction. Skip category × difficulty × locale matrices in the browser when those cases share the same path.
- Keep one browser suite for routine CI. Reuse the preview server and browser with fresh contexts for independent scenarios. Use the test clock and reduced motion for routine play, and retain real interaction and timing checks where those are the behavior under test.
- Aim for a 30–45 second routine check with warm dependencies. Measure before changing worker counts, and keep concurrency changes only when they improve wall time reliably on the relevant runners. See CONTRIBUTING.md for the test commands.
