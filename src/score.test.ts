import { expect, test } from 'bun:test'
import { recordBest } from './score'

test('keeps the highest score across rounds', () => {
  const data = new Map<string, string>()
  const store = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value)
  }
  expect(recordBest(0, store)).toBe(0)
  expect(recordBest(4, store)).toBe(4)
  expect(recordBest(2, store)).toBe(4)
  expect(recordBest(5, store)).toBe(5)
})
