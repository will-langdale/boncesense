import { expect, test } from 'bun:test'
import { GuessingRound } from './round'

test('correct guesses and passes keep the deck moving without resetting the timer', () => {
  const round = new GuessingRound(() => ['Robot', 'Pirate'], 1_000)

  expect(round.word).toBe('Pirate')
  expect(round.secondsRemaining(1_000)).toBe(60)

  round.answer(true, 2_000)
  expect(round.word).toBe('Robot')
  expect(round.score).toBe(1)

  round.answer(false, 30_000)
  expect(round.word).toBe('Pirate')
  expect(round.score).toBe(1)
  expect(round.secondsRemaining(30_000)).toBe(31)

  round.answer(true, 31_000)
  expect(round.word).toBe('Robot')
  expect(round.score).toBe(2)
  expect(round.correctWords).toEqual(['Pirate', 'Pirate'])
  expect(round.passedWords).toEqual(['Robot'])
})

test('the deadline locks the score and replay starts with a full minute', () => {
  const shuffle = () => ['Robot', 'Pirate']
  const round = new GuessingRound(shuffle, 1_000)
  expect(round.secondsRemaining(60_999)).toBe(1)
  round.answer(true, 60_999)

  expect(round.secondsRemaining(61_000)).toBe(0)
  round.answer(true, 61_000)
  round.answer(false, 90_000)
  expect(round.secondsRemaining(90_000)).toBe(0)
  expect(round.score).toBe(1)
  expect(round.word).toBe('Robot')

  const replay = new GuessingRound(shuffle, 90_000)
  expect(replay.secondsRemaining(90_000)).toBe(60)
  expect(round.correctWords).toEqual(['Pirate'])
  expect(round.passedWords).toEqual([])
  expect(replay.score).toBe(0)
  expect(replay.correctWords).toEqual([])
  expect(replay.passedWords).toEqual([])
  expect(replay.word).toBe('Pirate')
})
