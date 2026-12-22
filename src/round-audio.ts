const preferenceKey = 'boncesense.sound-muted'

// ZzFX parameters after frequency are attack, sustain, release, waveform,
// shape curve, pitch slide, slide acceleration, pitch jump and jump time.
const cues = {
  three: [0.24, 0, 145, 0.018, 0.09, 0.12, 3, 1, -2, 0, 80, 0.07],
  two: [0.25, 0, 185, 0.018, 0.11, 0.12, 3, 1, -2, 0, 90, 0.08],
  one: [0.26, 0, 230, 0.018, 0.13, 0.12, 3, 1, -2, 0, 100, 0.09],
  start: [0.44, 0, 392, 0.004, 0.10, 0.12, 0, 1, 0, 0, 196, 0.06],
  correct: [0.55, 0, 560, 0.005, 0.06, 0.08, 0, 1, 5],
  pass: [0.58, 0, 280, 0.008, 0.035, 0.10, 0, 1, -3],
  beat: [0.17, 0, 180, 0.003, 0.023, 0.05, 0, 1, -3],
  end: [0.31, 0, 330, 0.012, 0.19, 0.20, 3, 1, 1, 0, 165, 0.10],
}

type Cue = keyof typeof cues

export const countdownCues = ['one', 'two', 'three'] as const

// Beat intervals shorten from 1 s to 500 ms and finally to 250 ms.
export function finalBeat(remainingMs: number) {
  if (remainingMs > 10_000) return -1
  if (remainingMs > 5_000) return Math.floor((10_000 - remainingMs) / 1000)
  if (remainingMs > 2_000) return 5 + Math.floor((5_000 - remainingMs) / 500)
  return 11 + Math.floor((2_000 - remainingMs) / 250)
}

export function setupRoundAudio(toggle: HTMLInputElement) {
  let synth: typeof import('zzfx').ZZFX | undefined
  const ready = import('zzfx').then(({ ZZFX }) => {
    synth = ZZFX
  }).catch(() => {
    // Unsupported audio must not block gameplay.
  })
  const samples = new Map<Cue, number[]>()
  let answer: AudioBufferSourceNode | undefined
  let alert: AudioBufferSourceNode | undefined

  try {
    toggle.checked = localStorage.getItem(preferenceKey) === 'true'
  } catch {
    // The setting remains usable for this visit.
  }

  function stop() {
    answer?.stop()
    alert?.stop()
    answer = undefined
    alert = undefined
  }

  async function unlock() {
    if (toggle.checked) return
    if (!synth) await ready
    try {
      await synth?.audioContext.resume()
    } catch {
      // Audio can be unavailable or blocked by the browser.
    }
  }

  toggle.addEventListener('change', () => {
    try {
      localStorage.setItem(preferenceKey, String(toggle.checked))
    } catch {
      // The setting remains usable for this visit.
    }
    if (toggle.checked) stop()
    else void unlock()
  })

  function play(cue: Cue) {
    if (toggle.checked || synth?.audioContext.state !== 'running') return

    const isAnswer = cue === 'correct' || cue === 'pass'
    if (isAnswer) answer?.stop()
    else alert?.stop()

    let sound = samples.get(cue)
    if (!sound) {
      sound = synth.buildSamples(...cues[cue])
      if (cue === 'end') {
        // Four croaks in one buffer so muting or replay stops the whole chorus.
        sound = [
          ...synth.buildSamples(...cues.three),
          ...synth.buildSamples(...cues.two),
          ...synth.buildSamples(...cues.one),
          ...sound,
        ]
      }
      samples.set(cue, sound)
    }
    const source = synth.playSamples([sound])
    if (isAnswer) answer = source
    else alert = source
  }

  return { unlock, play, stop }
}
