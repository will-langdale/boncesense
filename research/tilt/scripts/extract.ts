import { orientationFacingUp, TiltGesture } from '../../../src/tilt'
import { tiltDefaults } from '../../../src/tilt-defaults'
import { quantile, read, round, save, variance, type Row } from './tables'

type Prompt = { id: string, expected: string, startMs: number, endMs: number }
type Sample = { source: string, t: number, beta: number, gamma: number }
type Export = { schemaVersion: number, windows: Prompt[], samples: Sample[], screens: { angleDeg: number }[] }

const [participant, session, path] = Bun.argv.slice(2)
if (!/^P\d+$/.test(participant) || !/^S\d+$/.test(session) || !path) {
  throw Error('Usage: bun extract.ts P001 S001 /path/to/export.json')
}
if (read('sessions').some(row => row.session === session)) throw Error('Session already exists')
const raw: Export = await Bun.file(path).json()
const windows = raw.windows
if (raw.schemaVersion !== 1 || !windows.length || windows.some((w, i) =>
  !/^[a-z][a-z0-9-]*$/.test(w.id) || !['none', 'pass', 'accept'].includes(w.expected)
  || !Number.isFinite(w.startMs) || !Number.isFinite(w.endMs) || w.endMs <= w.startMs
  || (i && w.startMs < windows[i - 1].endMs))) throw Error('Unsupported export or prompts')

const samples = raw.samples.filter(s => s.source === 'orientation' &&
  [s.t, s.beta, s.gamma].every(Number.isFinite))
const time = samples.map(s => s.t)
const gaps = time.slice(1).map((t, i) => t - time[i])
if (!gaps.length || gaps.some(x => x < 0)) throw Error('Need ordered orientation readings')
const angle = samples.map(s => Math.asin(orientationFacingUp(s.beta, s.gamma)) * 180 / Math.PI)
const abs = angle.map(Math.abs)
let left = 0
const speed = time.map((t, i) => {
  const start = t - 100
  if (start < time[0]) return 0
  while (time[left + 1] <= start) left++
  const fraction = (start - time[left]) / (time[left + 1] - time[left])
  return 10 * (angle[i] - angle[left] - fraction * (angle[left + 1] - angle[left]))
})

const exercises = windows.map(({ id, expected, startMs, endMs }) => {
  const indices = time.flatMap((t, i) => t >= startMs && t < endMs ? [i] : [])
  if (indices.length < 2) throw Error('Insufficient readings for ' + id)
  const a = indices.map(i => angle[i])
  const v = indices.map(i => speed[i])
  return { session, exercise: id, expected, duration_ms: round(endMs - startMs), samples: a.length,
    min_deg: round(Math.min(...a)), median_deg: round(quantile(a, .5)), max_deg: round(Math.max(...a)),
    sd_deg: round(Math.sqrt(variance(a))), min_dps: round(Math.min(...v)), max_dps: round(Math.max(...v)) }
})

// Keep peaks with a drop of at least 15 degrees on both sides before a higher peak.
function drop(i: number, step: number) {
  let low = abs[i]
  for (let j = i + step; abs[j] <= abs[i]; j += step) low = Math.min(low, abs[j])
  return abs[i] - low
}
const peaks = abs.flatMap((x, i) => {
  if (!(x >= 20 && x > abs[i - 1] && x >= abs[i + 1])) return []
  const prominence = Math.min(drop(i, -1), drop(i, 1))
  return prominence >= 15 ? [{ i, prominence }] : []
})

function replay(detector: TiltGesture) {
  return samples.flatMap(({ beta, gamma, t }) => {
    const result = detector.sample(beta, gamma, t)
    return result === undefined ? [] : [{ t, sign: result ? -1 : 1 }]
  })
}
const legacy = replay(new TiltGesture({ ...tiltDefaults, minNodSpeedDegPerSec: 0, acceptAngleDeg: -22, passAngleDeg: 22, neutralAngleDeg: 15 }))
// Keep method 1 comparable to the original angle-only recordings.
const current = replay(new TiltGesture({ ...tiltDefaults, minNodSpeedDegPerSec: 0 }))
const observations: Row[] = []
const crossings: Row[] = []
for (const [index, { i, prominence }] of peaks.entries()) {
  const observation = index + 1
  const prompt = windows.find(w => time[i] >= w.startMs && time[i] < w.endMs)
  if (!prompt) continue
  const sign = Math.sign(angle[i])
  const action = sign < 0 ? 'accept' : 'pass'
  const previous = peaks[index - 1]?.i ?? 0
  const next = peaks[index + 1]?.i ?? time.length - 1
  let start = i
  while (start > previous && sign * angle[start - 1] >= 20) start--
  const baseline = angle.slice(previous, start).slice(-30)
  const after = angle.slice(i, next)
  const recovery = after.findIndex(x => Math.abs(x) <= 20)
  const trigger = (events: typeof current) => events.find(e =>
    e.sign === sign && time[i] >= e.t && time[i] - e.t <= 500)
  const old = trigger(legacy)
  const hit = trigger(current)
  const quality = prompt.expected === action ? 'consistent' :
    time[i] - prompt.startMs < 1000 ? 'boundary' :
    prompt.expected === 'none' ? 'incidental' : 'mismatch'
  observations.push({ session, observation, exercise: prompt.id, expected: prompt.expected, action, quality,
    prominence_deg: round(prominence), resting_deg: baseline.length ? round(quantile(baseline, .5)) : '',
    peak_deg: round(angle[i]), peak_dps: round(Math.max(...speed.slice(start, i + 1).map(v => sign * v))),
    rise_ms: round(time[i] - time[start]), return_deg: round(after.reduce((a, b) => Math.abs(a) < Math.abs(b) ? a : b)),
    recovery_ms: recovery < 0 || !hit ? '' : round(time[i + recovery] - hit.t),
    next_peak_ms: peaks[index + 1] ? round(time[next] - time[i]) : '',
    legacy_hit: Number(!!old), default_hit: Number(!!hit), delay_ms: old && hit ? round(hit.t - old.t) : '' })

  for (let deg = 10; deg <= abs[i]; deg += 5) {
    let out = i
    while (out > previous && sign * angle[out - 1] >= deg) out--
    let back = i + 1
    while (back < next && sign * angle[back] > deg) back++
    crossings.push({ session, observation, deg, outward_ms: out === previous ? '' : round(time[out] - time[i]),
      outward_dps: out === previous ? '' : round(sign * speed[out]),
      inward_ms: back === next ? '' : round(time[back] - time[i]) })
  }
}

const sessions = [{ participant, session, method: 1, source: 'orientation',
  screen_deg: raw.screens.length === 1 ? Number(raw.screens[0].angleDeg) : 'mixed',
  hz: round(1000 * gaps.length / (time.at(-1)! - time[0])), max_gap_ms: round(Math.max(...gaps)),
  legacy_events: legacy.length, default_events: current.length }]
save({ sessions, exercises, observations, crossings })
console.log(session, exercises.length, 'exercises,', observations.length, 'peaks,', current.length, 'answers')
