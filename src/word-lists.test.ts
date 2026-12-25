import { expect, test } from 'bun:test'
import { createWordListCatalogue, difficulties, wordListCatalogue } from './word-lists.ts'
import { enGB } from './word-lists/en-GB/index.ts'

test('the British catalogue has playable decks and keeps clue modes in the picker', () => {
  const { categories, filters } = wordListCatalogue
  expect(categories[0].id).toBe('animals')
  expect<string[]>(categories.map(deck => deck.id).sort()).toEqual(Object.keys(enGB.decks).sort())
  for (const deck of categories) {
    for (const difficulty of difficulties) expect(deck.words[difficulty].length).toBeGreaterThanOrEqual(50)
  }

  expect(categories.find(deck => deck.id === 'guitar-riffs')).toMatchObject({
    topic: 'music',
    mode: 'sing',
    filter: { id: 'sing', label: 'Sing It!' },
    instruction: 'Hum or sing the guitar riff for your team to guess.',
  })
  expect(filters).toContainEqual({ id: 'music', label: 'Music' })
  expect(filters).toContainEqual({ id: 'act', label: 'Act It!' })
})

test('another locale can supply its own prompts, labels and clue instructions', () => {
  const animals = { name: 'Animaux', words: { Easy: ['Renard'], Medium: ['Loutre'], Hard: ['Genette'] } }
  const emojis = { name: 'Émojis', words: { Easy: ['🐈'], Medium: ['🦩'], Hard: ['🦔'] } }
  const catalogue = createWordListCatalogue('fr-FR', {
    ...enGB,
    difficultyLabels: { Easy: 'Facile', Medium: 'Moyen', Hard: 'Difficile' },
    topicLabels: { ...enGB.topicLabels, nature: 'Nature' },
    modeLabels: { ...enGB.modeLabels, act: 'Mimez !' },
    modeInstructions: { ...enGB.modeInstructions, act: 'Mimez en silence.' },
    decks: { animals, emojis },
  })

  expect(catalogue.difficultyLabels.Hard).toBe('Difficile')
  expect(catalogue.categories.map(deck => deck.id)).toEqual(['animals', 'emojis'])
  expect(catalogue.categories[0]).toMatchObject(animals)
  expect(catalogue.categories[1]).toMatchObject({
    ...emojis,
    filter: { id: 'act', label: 'Mimez !' },
    instruction: 'Mimez en silence.',
  })
  expect(catalogue.filters.map(filter => filter.id)).toEqual(['act', 'nature'])
})
