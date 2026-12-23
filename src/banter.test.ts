import { expect, test } from 'bun:test'
import { lines, sampleLine, type Reaction } from './banter'

test('every reaction has 50 distinct lines', () => {
  expect(Object.keys(lines)).toHaveLength(8)
  for (const pool of Object.values(lines)) {
    expect(pool).toHaveLength(50)
    expect(new Set(pool.map(line => line.trim().toLowerCase())).size).toBe(50)
  }
})

test('each draw samples the full pool independently, including the previous line', () => {
  for (const reaction of Object.keys(lines) as Reaction[]) {
    const pool = lines[reaction]
    for (const i of [49, 0, 21, 21, 0]) {
      expect(sampleLine(reaction, () => (i + 0.5) / pool.length)).toBe(pool[i])
    }
  }
})
