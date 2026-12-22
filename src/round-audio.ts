const preferenceKey = 'boncesense.sound-muted'

// ZzFX parameters after frequency are attack, sustain, release, waveform,
// shape curve, pitch slide, slide acceleration, pitch jump and jump time.
const cues = {
  start: [0.55, 0, 392, 0.01, 0.10, 0.12, 0, 1, 0, 0, 196, 0.10],
  correct: [0.55, 0, 560, 0.005, 0.06, 0.08, 0, 1, 5],
  pass: [0.58, 0, 280, 0.008, 0.035, 0.10, 0, 1, -3],
  tick: [0.38, 0, 880, 0.003, 0.025, 0.04],
  end: [0.52, 0, 165, 0.006, 0.12, 0.16, 3, 1, -1, 0, -35, 0.08],
}

type Cue = keyof typeof cues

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
      samples.set(cue, sound)
    }
    const source = synth.playSamples([sound])
    if (isAnswer) answer = source
    else alert = source
  }

  return { unlock, play, stop }
}
