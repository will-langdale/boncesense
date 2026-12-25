import { expect, test } from 'bun:test'
import { GuessingRound } from './round'
import { categories, difficulties } from './word-lists'

test('each difficulty has at least 50 prompts and each category has unique prompts', () => {
  for (const { name, words } of categories) {
    const seen = new Set<string>()
    for (const level of difficulties) {
      expect(words[level].length, `${name} / ${level}`).toBeGreaterThanOrEqual(50)
      for (const word of words[level]) {
        const key = word.normalize('NFKC').trim().toLowerCase()
        expect(key && !seen.has(key), `Empty or duplicate prompt in ${name}: ${word}`).toBeTruthy()
        seen.add(key)
      }
    }
  }
})

test('each deck deals every prompt before reshuffling without repeating the last card', () => {
  for (const { name, words } of categories) {
    for (const level of difficulties) {
      const deck = words[level]
      let deals = 0
      // Reverse the second deal to force the boundary collision.
      const round = new GuessingRound(() => ++deals === 2 ? [...deck].reverse() : [...deck], 0)
      let previousWord: string | undefined
      for (let cycle = 0; cycle < 2; cycle++) {
        const dealt = new Set<string>()
        expect(round.word, `${name} / ${level} at the deal boundary`).not.toBe(previousWord)
        for (let card = 0; card < deck.length; card++) {
          previousWord = round.word
          dealt.add(previousWord)
          round.answer(false, 0)
        }
        expect(dealt, `${name} / ${level}, deal ${cycle + 1}`).toEqual(new Set(deck))
      }
    }
  }
})
