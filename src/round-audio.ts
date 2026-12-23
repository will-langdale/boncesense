import musicUrl from './audio/DavidKBD - 07 - Dancing Under the Palm Trees - Skank the Summer.ogg'
import type Phaser from 'phaser'

const preferenceKey = 'boncesense.sound-muted'

export const countdownCues = ['one', 'two', 'three'] as const

// Beat intervals shorten from 1 s to 500 ms and finally to 250 ms.
export function finalBeat(remainingMs: number) {
  if (remainingMs > 10_000) return -1
  if (remainingMs > 5_000) return Math.floor((10_000 - remainingMs) / 1000)
  if (remainingMs > 2_000) return 5 + Math.floor((5_000 - remainingMs) / 500)
  return 11 + Math.floor((2_000 - remainingMs) / 250)
}

type Cue = typeof countdownCues[number] | 'start' | 'beat' | 'correct' | 'pass' | 'confused' | 'angry' | 'end'

export function setupRoundAudio(scene: Phaser.Scene, toggle: HTMLInputElement, files: Record<string, string>) {
  const context = (scene.sound as Phaser.Sound.WebAudioSoundManager).context
  const cache = scene.cache.audio
  const controller = new AbortController()
  const voices = new Map<Phaser.Sound.WebAudioSound, Phaser.Tweens.Tween | undefined>()
  let disposed = false

  try {
    toggle.checked = localStorage.getItem(preferenceKey) === 'true'
  } catch {
    // The setting remains usable for this visit.
  }

  async function load() {
    if (!context) return
    const { signal } = controller
    const timeout = window.setTimeout(() => controller.abort(), 3500)
    // Decoding itself isn't abortable. Release the screen even if it hangs.
    await Promise.race([
      new Promise<void>(resolve => signal.addEventListener('abort', () => resolve(), { once: true })),
      Promise.allSettled(Object.entries(files).map(async ([path, url]) => {
        const key = path.split('/').pop()!.replace('.wav', '')
        if (cache.exists(key)) return
        const response = await fetch(url, { signal })
        if (!response.ok) return
        const buffer = await context.decodeAudioData(await response.arrayBuffer())
        if (!signal.aborted) cache.add(key, buffer)
      })),
    ])
    clearTimeout(timeout)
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
  window.addEventListener('click', unlock)
  window.addEventListener('keydown', unlock)
  toggle.addEventListener('change', changeMute)

  function hit(key: string, volume: number, pitch: number, curve: number[] = [], delay = 0) {
    if (!cache.exists(key)) return
    const sound = scene.sound.add(key) as Phaser.Sound.WebAudioSound
    const detune = pitch + Math.random() * 60 - 30
    sound.once('complete', () => {
      voices.get(sound)?.stop()
      voices.delete(sound)
      sound.destroy()
    })
    sound.play({ volume: volume * (.9 + Math.random() * .1), rate: .98 + Math.random() * .04, detune, delay })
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

  function play(cue: Cue) {
    if (disposed || toggle.checked || context?.state !== 'running') return
    if (cue !== 'beat') stop()
    switch (cue) {
      case 'three': return hit('Frog_Land_02_Heavy', .65, -250)
      case 'two': return hit('Frog_Land_02', .65, 0)
      case 'one': return hit('Frog_Land_01_Wet', .65, 300)
      case 'beat': return hit('Frog_Land_02_Light', .2, 550)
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
        // Six frogs invade the stage in two loose triplets.
        ;[-420, 80, 320, -180, 240, 550].forEach((pitch, i) => {
          croak(pitch, [i % 2 ? 280 : -180], .19 + i * .008, i * .115 + (i >= 3 ? .09 : 0))
        })
    }
  }

  function destroy() {
    disposed = true
    music.pause()
    music.removeAttribute('src')
    music.load()
    window.removeEventListener('click', unlock)
    window.removeEventListener('keydown', unlock)
    controller.abort()
    toggle.removeEventListener('change', changeMute)
    stop()
  }

  return { ready: load(), menu, unlock, play, stop, destroy }
}
