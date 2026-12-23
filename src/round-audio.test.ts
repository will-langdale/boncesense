import { expect, test } from 'bun:test'
import { clockPattern, clockSpeed } from './clock'

test('the clock doubles at fifteen seconds and triples at seven', () => {
  expect([120000, 15001, 15000, 7001, 7000, 1].map(clockSpeed)).toEqual([1, 1, 2, 2, 3, 3])
})

test('each second contains evenly spaced tick and tock pairs', () => {
  for (const speed of [1, 2, 3] as const) {
    const pattern = clockPattern(48000, speed)
    const starts = []
    for (let i = 1; i < pattern.length; i++) {
      if (pattern[i] !== 0 && pattern[i - 1] === 0) starts.push(i - 1)
    }
    expect(starts).toEqual(Array.from({ length: speed * 2 }, (_, i) => i * 24000 / speed))
    expect(pattern.every(sample => Math.abs(sample) < .6)).toBe(true)
  }
})
