import { quantile, read, round, variance } from './tables'

const sessions = read('sessions')
if (!sessions.length || sessions.some(s => s.method !== '1')) throw Error('Expected method 1 sessions')
const exercises = read('exercises')
const observations = read('observations')
const crossings = read('crossings')
const totals = (rows: typeof observations, key: string) => rows.reduce((sum, row) => sum + Number(row[key]), 0)

function describe(rows: typeof observations, key: string) {
  const x = rows.filter(r => r[key] !== '').map(r => Math.abs(Number(r[key])))
  if (!x.length) return
  console.log(key, { n: x.length, min: Math.min(...x), median: round(quantile(x, .5)),
    p90: round(quantile(x, .9)), max: Math.max(...x), sampleVariance: x.length > 1 ? round(variance(x)) : null })
}

console.log(new Set(sessions.map(s => s.participant)).size, 'participants,', sessions.length, 'sessions,',
  exercises.length, 'exercises,', observations.length, 'peaks')
console.log('Non-answer prompt seconds including transitions:',
  round(totals(exercises.filter(e => e.expected === 'none'), 'duration_ms') / 1000))
console.log('All replay events (legacy/default):', totals(sessions, 'legacy_events'), totals(sessions, 'default_events'))

const gestures = observations.filter(o => +o.prominence_deg >= 25 && o.quality !== 'incidental')
for (const action of ['accept', 'pass']) {
  const rows = gestures.filter(o => o.action === action)
  console.log(action, 'magnitudes')
  for (const key of ['peak_deg', 'peak_dps', 'recovery_ms']) describe(rows, key)
}
console.log('Matched substantial peaks (legacy/default):', totals(gestures, 'legacy_hit'), totals(gestures, 'default_hit'))
describe(gestures, 'delay_ms')
describe(gestures, 'recovery_ms')
const incidental = observations.filter(o => o.quality === 'incidental')
console.log('Incidental peaks (legacy/default):', totals(incidental, 'legacy_hit'), totals(incidental, 'default_hit'))
for (const deg of [20, 25, 30, 35, 40, 45, 50, 55, 60]) {
  const atAngle = crossings.filter(c => +c.deg === deg && c.outward_ms !== '')
  const count = (rows: typeof gestures) => rows.filter(o => atAngle.some(c =>
    o.session === c.session && o.observation === c.observation)).length
  console.log(deg, 'degrees crossed (substantial/incidental):', count(gestures), count(incidental))
}
