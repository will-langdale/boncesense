import { TiltGesture } from '../../../src/tilt.ts'
// Replay the #71 angle detector, measuring evidence available at first crossing.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const rad = Math.PI / 180
function replay(points, windowMs) {
  let armed = false
  let since
  let cooldown = 0
  let start = 0
  const hits = []
  for (const [i, { t, angle }] of points.entries()) {
    // Avoid inferring velocity across sparse samples.
    if (i && t - points[i - 1].t > 50) start = i
    while (points[start].t < t - windowMs) start++
    if (!armed) {
      if (since !== undefined && t - since >= 120) armed = true
      if (Math.abs(angle) <= 20) since ??= Math.max(t, cooldown)
      else since = undefined
    }
    if (!armed || Math.abs(angle) < 45) continue
    const span = t - points[start].t
    const direction = Math.sign(angle)
    const speed = span >= windowMs * 0.6
      ? direction * (angle - points[start].angle) * 1000 / span
      : null
    hits.push({ t, direction, speed })
    // Consume even a rejected crossing so a held tilt cannot score later.
    armed = false
    since = undefined
    cooldown = t + 300
    start = i
  }
  return hits
}

function passes(hit, down, up) {
  const floor = hit.direction < 0 ? down : up
  return !floor || (hit.speed !== null && hit.speed >= floor)
}

for (const sign of [-1, 1]) {
  for (const rate of [30, 250]) {
    const trace = Array.from({ length: 201 }, (_, i) => ({
      t: i * 10, angle: sign * Math.min(60, rate * Math.max(0, i - 20) / 100),
    }))
    const hits = replay(trace, 100)
    assert.equal(hits.length, 1)
    assert.equal(passes(hits[0], 150, 0), sign > 0 || rate >= 150)
  }
}
const files = process.argv.slice(2)
assert(files.length, 'Supply calibration JSON paths')
const sessions = files.map(file => JSON.parse(readFileSync(file, 'utf8')).samples
  .filter(s => s.source === 'orientation' && Number.isFinite(s.beta) && Number.isFinite(s.gamma))
  .map(({ t, beta, gamma }) => ({
    t, angle: Math.round(1e6 * Math.asin(Math.cos(beta * rad) * Math.cos(gamma * rad)) / rad) / 1e6,
  })))

for (const points of sessions) {
  const detector = new TiltGesture()
  const actual = points.flatMap(({ t, angle }) => {
    const result = detector.sampleFacingUp(Math.sin(angle * rad), t)
    return result === undefined ? [] : [[t, result]]
  })
  const baseline = replay(points, 100)
  assert.deepEqual(actual, baseline.filter(h => passes(h, 150, 0)).map(h => [h.t, h.direction < 0]))
  console.log('Live answers / angle-only', actual.length, baseline.length)
}

for (const ms of [75, 100, 150]) {
  const hits = sessions.flatMap(points => replay(points, ms))
  for (const direction of [-1, 1]) {
    const group = hits.filter(h => h.direction === direction)
    const rates = group.map(h => h.speed).filter(v => v !== null).sort((a,b) => a-b)
    const mid = rates.length / 2
    const median = (rates[Math.floor(mid)] + rates[Math.ceil(mid)-1]) / 2
    console.log(ms, direction < 0 ? 'down' : 'up', group.length, 'unknown', group.length - rates.length,
      'min/median/max', rates[0], median, rates.at(-1))
  }
  for (const floor of [100, 150, 200, 250, 300]) {
    console.log(ms, floor, 'down only / both', hits.filter(h => passes(h, floor, 0)).length,
      hits.filter(h => passes(h, floor, floor)).length)
  }
}
