import { decks, type DeckId } from './word-lists/decks.ts'
import { enGB } from './word-lists/en-GB/index.ts'
import type { LocaleContent } from './word-lists/types.ts'

export { difficulties, type Difficulty } from './word-lists/types.ts'

export function createWordListCatalogue(locale: string, content: LocaleContent) {
  const categories = (Object.keys(decks) as DeckId[]).flatMap(id => {
    const localised = content.decks[id]
    if (!localised) return []

    const { topic, mode } = decks[id]
    const filter = mode === 'describe'
      ? { id: topic, label: content.topicLabels[topic] }
      : { id: mode, label: content.modeLabels[mode] }

    return [{
      ...localised,
      id,
      topic,
      mode,
      filter,
      instruction: localised.instruction ?? (mode === 'describe' ? undefined : content.modeInstructions[mode]),
    }]
  })

  const filters = [...new Map(categories.map(deck => [deck.filter.id, deck.filter])).values()]
    .sort((a, b) => a.label.localeCompare(b.label, locale))

  return { locale, categories, filters, difficultyLabels: content.difficultyLabels }
}

export const wordListCatalogue = createWordListCatalogue('en-GB', enGB)
