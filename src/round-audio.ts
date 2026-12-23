import musicUrl from './audio/DavidKBD - 07 - Dancing Under the Palm Trees - Skank the Summer.ogg'
import type Phaser from 'phaser'

const preferenceKey = 'boncesense.sound-muted'

export const countdownCues = ['one', 'two', 'three'] as const

// Identify the most recent tick by the seconds left on the clock.
// Skipped frames advance directly to one tick instead of replaying a backlog.
export function timerBeat(remainingMs: number) {
  const interval = remainingMs > 10_000 ? 5000 : remainingMs > 3000 ? 1000 : 500
  return Math.ceil(remainingMs / interval) * interval / 1000
}

type Cue = typeof countdownCues[number] | 'start' | 'correct' | 'pass' | 'confused' | 'angry' | 'end'

export function setupRoundAudio(scene: Phaser.Scene, toggle: HTMLInputElement, files: Record<string, string>) {
  const context = (scene.sound as Phaser.Sound.WebAudioSoundManager).context
  const cache = scene.cache.audio
  const finaleController = new AbortController()
  const controller = new AbortController()
  const voices = new Map<Phaser.Sound.WebAudioSound, Phaser.Tweens.Tween | undefined>()
  let disposed = false

  try {
    toggle.checked = localStorage.getItem(preferenceKey) === 'true'
  } catch {
    // The setting remains usable for this visit.
  }

  function loadSamples(extension: string, signal: AbortSignal) {
    return Promise.allSettled(Object.entries(files).map(async ([path, url]) => {
      if (!path.endsWith(extension)) return
      const key = path.split('/').pop()!.slice(0, -extension.length)
      if (cache.exists(key)) return
      const response = await fetch(url, { signal })
      if (!response.ok) return
      const buffer = await context.decodeAudioData(await response.arrayBuffer())
      if (!signal.aborted) cache.add(key, buffer)
    }))
  }

  async function load() {
    if (!context) return
    const { signal } = controller
    const timeout = window.setTimeout(() => controller.abort(), 3500)
    // Decoding itself isn't abortable. Release the screen even if it hangs.
    await Promise.race([
      new Promise<void>(resolve => signal.addEventListener('abort', () => resolve(), { once: true })),
      loadSamples('.wav', signal),
    ])
    clearTimeout(timeout)
    // The longer results clips can decode while players choose a category.
    if (!disposed) void loadSamples('.mp3', finaleController.signal)
  }

  function stop() {
    for (const [sound, tween] of voices) {
      tween?.stop()
      sound.destroy()
    }
    voices.clear()
  }

  const music = new Audio()
  music.preload = 'none'
  music.loop = true
  music.volume = .32
  music.src = musicUrl
  let inMenu = true

  function menu(visible: boolean) {
    inMenu = visible
    stop()
    if (visible) void unlock()
    else music.pause()
  }

  async function unlock() {
    if (disposed || toggle.checked || !context) return
    if (inMenu && music.paused) void music.play().catch(() => {})
    try {
      if (context.state !== 'running') await context.resume()
    } catch {
      // A later gesture can retry.
    }
  }

  function changeMute() {
    try {
      localStorage.setItem(preferenceKey, String(toggle.checked))
    } catch {
      // Private browsing can restrict storage.
    }
    if (toggle.checked) {
      music.pause()
      stop()
    }
    else void unlock()
  }
  async function click(event: MouseEvent) {
    const button = event.target instanceof Element && event.target.closest('button')
    await unlock()
    if (button && !disposed && !toggle.checked && context?.state === 'running') {
      hit('soft_click_01', .16, 0)
    }
  }
  window.addEventListener('click', click)
  window.addEventListener('keydown', unlock)
  toggle.addEventListener('change', changeMute)

  function hit(key: string, volume: number, pitch: number, curve: number[] = [], delay = 0) {
    if (!cache.exists(key)) return
    const sound = scene.sound.add(key) as Phaser.Sound.WebAudioSound
    const frog = key.startsWith('Frog_')
    const detune = pitch + (frog ? Math.random() * 60 - 30 : 0)
    sound.once('complete', () => {
      voices.get(sound)?.stop()
      voices.delete(sound)
      sound.destroy()
    })
    sound.play({ volume: frog ? volume * (.9 + Math.random() * .1) : volume, rate: frog ? .98 + Math.random() * .04 : 1, detune, delay })
    const tween = curve.length ? scene.tweens.addCounter({
      from: 0, to: curve.length, delay: delay * 1000, duration: 270,
      onUpdate: t => {
        const position = t.getValue() ?? 0
        const i = Math.min(Math.floor(position), curve.length - 1)
        const from = i === 0 ? 0 : curve[i - 1]
        sound.setDetune(detune + from + (curve[i] - from) * (position - i))
      },
    }) : undefined
    voices.set(sound, tween)
  }

  function croak(pitch: number, curve: number[], volume: number, delay = 0) {
    const variants = ['Heavy', 'Medium', 'Light'].filter(v => cache.exists('Frog_Croak_' + v))
    if (!variants.length) return
    const variant = variants[Math.floor(Math.random() * variants.length)]
    hit('Frog_Croak_' + variant, volume, pitch, curve, delay + Math.random() * .024)
  }

  function tick(seconds: number) {
    if (disposed || toggle.checked || context?.state !== 'running') return
    const pressure = Math.max(0, 10 - seconds) / 10
    const step = seconds > 10 ? seconds / 5 : seconds > 3 ? seconds : seconds * 2 + 1
    const accent = step % 2 ? 100 : -100
    hit('Frog_Land_02_Light', .28 + .1 * pressure, 500 + accent + 450 * pressure)
    // A hard attack over the landing climbs an octave into the finish.
    if (seconds <= 10) hit('soft_click_01', .1 + .08 * pressure, -300 + 1200 * pressure)
  }

  function play(cue: Cue) {
    if (disposed || toggle.checked || context?.state !== 'running') return
    stop()
    if (cue === 'correct') hit('notification_01', .21, 0, [], .045)
    if (cue === 'pass' || cue === 'confused' || cue === 'angry') {
      hit('cozy_cancel_01', .17, -100, [], .035)
    }
    switch (cue) {
      case 'three': return hit('Frog_Land_02_Heavy', .65, -250)
      case 'two': return hit('Frog_Land_02', .65, 0)
      case 'one': return hit('Frog_Land_01_Wet', .65, 300)
      case 'start':
        hit('Frog_Jump_01', .48, 250)
        return croak(-250, [850], .46)
      case 'correct':
        hit('Frog_Jump_02_Light', .4, 400)
        return croak(100, [550], .5)
      case 'pass':
        hit('Frog_Jump_02_Medium', .35, -200)
        return croak(200, [-700], .5)
      case 'confused':
        hit('Frog_Land_01_Wet', .35, 150)
        return croak(0, [350, -180, 500], .5)
      case 'angry':
        hit('Frog_Jump_02_Heavy', .4, -200)
        return croak(-350, [160, -100, 160, -100, 160, -180], .5)
      case 'end':
        hit('Victory', .33, 0, [], .18)
        hit('Applause', .38, 0, [], .35)
        // Six frogs invade the stage in two loose triplets.
        ;[-420, 80, 320, -180, 240, 550].forEach((pitch, i) => {
          croak(pitch, [i % 2 ? 280 : -180], .16 + i * .008, i * .115 + (i >= 3 ? .09 : 0))
        })
    }
  }

  function destroy() {
    disposed = true
    music.pause()
    music.removeAttribute('src')
    music.load()
    window.removeEventListener('click', click)
    window.removeEventListener('keydown', unlock)
    finaleController.abort()
    controller.abort()
    toggle.removeEventListener('change', changeMute)
    stop()
  }

  return { ready: load(), menu, unlock, play, tick, stop, destroy }
}
