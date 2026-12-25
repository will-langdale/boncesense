import { decks, type DeckId } from './word-lists/decks.ts'
import { enGB } from './word-lists/en-GB/index.ts'
import type { LocaleContent } from './word-lists/types.ts'

export { difficulties, type Difficulty } from './word-lists/types.ts'

export function createWordListCatalogue(locale: string, content: LocaleContent) {
  const categories = (Object.keys(decks) as DeckId[]).flatMap(id => {
    const localised = content.decks[id]
    if (!localised) return []

    const { topic, mode } = decks[id]
    return [{
      ...localised,
      id,
      topic,
      mode,
      topicLabel: content.topicLabels[topic],
      modeLabel: content.modeLabels[mode],
      instruction: localised.instruction ?? (mode === 'describe' ? undefined : content.modeInstructions[mode]),
    }]
  })

  const topics = [...new Set(categories.map(deck => deck.topic))]
    .map(id => ({ id, label: content.topicLabels[id] }))
    .sort((a, b) => a.label.localeCompare(b.label, locale))

  const modes = (['describe', 'act', 'sing'] as const)
    .filter(id => categories.some(deck => deck.mode === id))
    .map(id => ({ id, label: content.modeLabels[id] }))

  return { locale, categories, topics, modes, difficultyLabels: content.difficultyLabels }
}

export const wordListCatalogue = createWordListCatalogue('en-GB', enGB)
