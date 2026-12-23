export function clockSpeed(remainingMs: number) {
  return remainingMs > 15_000 ? 1 : remainingMs > 7000 ? 2 : 3
}

// One second of paired escapement strikes. Keep the resonances fixed as the
// tempo changes so the low tock stays distinct even at six strikes per second.
export function clockPattern(rate: number, speed: 1 | 2 | 3) {
  const samples = new Float32Array(rate)
  let seed = 17
  for (let beat = 0; beat < speed * 2; beat++) {
    const tick = beat % 2 === 0
    const offset = Math.round(beat * rate / (speed * 2))
    const fundamental = tick ? 1620 : 930
    const level = (beat === 0 ? .24 : tick ? .20 : .18) * (1 + .09 * (speed - 1))
    for (let i = 0; i < rate * .09; i++) {
      const t = i / rate
      const phase = 2 * Math.PI * fundamental * t
      // A short metal contact, a second catch, and a hollow wooden body.
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const noise = seed / 2147483648 - 1
      const contact = noise * (Math.exp(-t * 640) + .35 * Math.exp(-Math.abs(t - .007) * 950))
      const body = .56 * Math.sin(phase) * Math.exp(-t * (tick ? 115 : 82))
      const edge = .34 * Math.sin(phase * 2.37) * Math.exp(-t * 245)
      samples[offset + i] = level * Math.min(1, i / 6) * (contact + body + edge)
    }
  }
  return samples
}

export function createClock(manager: Phaser.Sound.WebAudioSoundManager) {
  const context = manager.context
  const patterns = new Map<number, AudioBuffer>()
  let source: AudioBufferSourceNode | undefined
  let speed = 0

  function stop() {
    source?.stop()
    source?.disconnect()
    source = undefined
    speed = 0
  }

  function sync(remainingMs: number) {
    const next = clockSpeed(remainingMs)
    if (context?.state !== 'running' || speed === next) return
    stop()
    speed = next
    let pattern = patterns.get(next)
    if (!pattern) {
      pattern = context.createBuffer(1, context.sampleRate, context.sampleRate)
      pattern.getChannelData(0).set(clockPattern(context.sampleRate, next))
      patterns.set(next, pattern)
    }
    source = context.createBufferSource()
    source.buffer = pattern
    source.loop = true
    source.connect(manager.destination)
    // Rejoin the current second after unmuting or resuming a paused round.
    const elapsed = (1000 - remainingMs % 1000) % 1000
    source.start(0, elapsed < 50 ? 0 : elapsed / 1000)
  }

  return { stop, sync }
}
