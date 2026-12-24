import { expect, test } from 'bun:test'
import { quantile, read, variance } from './tables'
import { tiltDefaults } from '../../../src/tilt-defaults'

test('method 1 replays use the same settings across sessions', () => {
  expect(tiltDefaults).toEqual({
    minNodSpeedDegPerSec: 150, acceptAngleDeg: -45, passAngleDeg: 45, restingAngleDeg: 0,
    neutralAngleDeg: 20, neutralDurationMs: 120, cooldownMs: 300,
  })
})

test('linear quantiles and sample variance', () => {
  expect(quantile([3, 1, 4, 2], .5)).toBe(2.5)
  expect(variance([1, 2, 3])).toBe(1)
})

test('the first four sessions preserve the replay comparison', () => {
  const ids = new Set(['S001', 'S002', 'S003', 'S004'])
  const peaks = read('observations').filter(o => ids.has(o.session))
  const substantial = peaks.filter(o => +o.prominence_deg >= 25 && o.quality !== 'incidental')
  const scans = peaks.filter(o => o.quality === 'incidental')
  expect(substantial).toHaveLength(66)
  expect(substantial.filter(o => +o.legacy_hit)).toHaveLength(65)
  expect(substantial.filter(o => +o.default_hit)).toHaveLength(66)
  expect(scans.filter(o => +o.legacy_hit)).toHaveLength(2)
  expect(scans.filter(o => +o.default_hit)).toHaveLength(0)
})
