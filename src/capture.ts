import { gestures } from './gestures'

export const prompts = [
  ['nod', 'nod', 'accept', gestures.nod],
  ['pass', 'pass', 'pass', gestures.pass],
  ['quick-nod', 'nod', 'accept', 'Quick! ' + gestures.nod],
  ['quick-pass', 'pass', 'pass', 'Quick! ' + gestures.pass],
  ['clues', 'clues', 'none', gestures.clues],
  ['annoyed', 'annoyed', 'none', 'Get annoyed. Show it without passing.'],
  ['scan', 'clues', 'none', 'Really confused? Look everywhere.'],
  ['frustrated', 'annoyed', 'none', 'Really annoyed? Show it without passing.'],
  ['repeat-pass', 'pass', 'pass', gestures.pass],
  ['repeat-nod', 'nod', 'accept', gestures.nod],
] as const

export const windowMs = 5000

function screenState() {
  return {
    type: screen.orientation?.type ?? null,
    angleDeg: screen.orientation?.angle ?? window.orientation ?? null,
    width: innerWidth, height: innerHeight,
    boardRotated: document.body.classList.contains('sideways-round'),
  }
}

// Browser sensor objects expose their values through prototype getters.
function axes(value: DeviceMotionEventAcceleration | null) {
  if (!value) return null
  const { x, y, z } = value
  return { x, y, z }
}

export function capture(start: number, signal: AbortSignal) {
  const elapsed = () => performance.now() - start
  const samples: (
    | { source: 'orientation'; t: number; alpha: number | null; beta: number | null; gamma: number | null; absolute: boolean }
    | { source: 'motion'; t: number; interval: number; rotationRate: DeviceMotionEventRotationRate | null;
        gravityIncluded: ReturnType<typeof axes>; acceleration: ReturnType<typeof axes> }
  )[] = []
  const screens = [{ t: 0, ...screenState() }]
  const windows: { id: string; move: string; expected: string; caption: string; startMs: number; endMs: number | null }[] = []
  let orientation = 0
  let rotation = 0
  let gravity = 0
  const changed = () => screens.push({ t: elapsed(), ...screenState() })
  window.addEventListener('resize', changed, { signal })
  window.addEventListener('orientationchange', changed, { signal })
  screen.orientation?.addEventListener('change', changed, { signal })
  window.addEventListener('deviceorientation', ({ alpha, beta, gamma, absolute }) => {
    samples.push({ source: 'orientation', t: elapsed(), alpha, beta, gamma, absolute })
    if (Number.isFinite(beta) && Number.isFinite(gamma)) orientation++
  }, { signal })
  window.addEventListener('devicemotion', event => {
    const { rotationRate: rate, interval, acceleration, accelerationIncludingGravity } = event
    const rotationRate = rate && { alpha: rate.alpha, beta: rate.beta, gamma: rate.gamma }
    const gravityIncluded = axes(accelerationIncludingGravity)
    samples.push({ source: 'motion', t: elapsed(), interval, rotationRate, gravityIncluded, acceleration: axes(acceleration) })
    if (rotationRate && Object.values(rotationRate).every(Number.isFinite)) rotation++
    if (gravityIncluded && Object.values(gravityIncluded).every(Number.isFinite)) gravity++
  }, { signal })

  return {
    boundary(index: number) {
      const t = index === 0 ? 0 : elapsed()
      if (index) windows[index - 1].endMs = t
      if (index === prompts.length) return
      const [id, move, expected, caption] = prompts[index]
      windows.push({ id, move, expected, caption, startMs: t, endMs: null })
    },
    report() {
      return {
        schemaVersion: 1, repetitionPolicy: 'optional-return-upright', userAgent: navigator.userAgent, screens, windowMs, windows,
        units: {
          t: 'ms from first prompt at event delivery', interval: 'ms',
          orientation: 'degrees', rotationRate: 'degrees/s', acceleration: 'm/s²', gravityIncluded: 'm/s²',
          axes: 'alpha Z, beta X, gamma Y in device coordinates',
        },
        validReadings: { orientation, rotation, gravity }, samples,
      }
    },
  }
}
