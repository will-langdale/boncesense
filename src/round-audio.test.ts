import { expect, test } from 'bun:test'
import { finalBeat } from './round-audio'

test('the final ten seconds move from one beat to four beats per second', () => {
  expect(finalBeat(10_001)).toBe(-1)
  expect([10_000, 9_001, 9_000, 5_001].map(finalBeat)).toEqual([0, 0, 1, 4])
  expect([5_000, 4_501, 4_500, 2_001].map(finalBeat)).toEqual([5, 5, 6, 10])
  expect([2_000, 1_751, 1_750, 1].map(finalBeat)).toEqual([11, 11, 12, 18])
})
