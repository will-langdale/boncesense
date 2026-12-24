import { createClock } from './clock'
import passUrl from './audio/cozy_cancel_01.wav?inline'
import jumpUrl from './audio/Frog_Jump_02_Medium.wav?inline'
import croakUrl from './audio/Frog_Croak_Medium.wav?inline'
import musicUrl from './audio/DavidKBD - 07 - Dancing Under the Palm Trees - Skank the Summer.ogg'
import type Phaser from 'phaser'

const legacyMuteKey = 'boncesense.sound-muted'
const musicMuteKey = 'boncesense.music-muted'
const effectsMuteKey = 'boncesense.effects-muted'

export const countdownCues = ['one', 'two', 'three'] as const

type Cue = typeof countdownCues[number] | 'start' | 'correct' | 'pass' | 'confused' | 'angry' | 'applause' | 'end'

export function setupRoundAudio(
  scene: Phaser.Scene,
  { muteMusic, muteEffects }: { muteMusic: HTMLInputElement; muteEffects: HTMLInputElement },
  files: Record<string, string>,
  onSampleChecked: () => void,
) {
  const manager = scene.sound as Phaser.Sound.WebAudioSoundManager
  const context = manager.context
  const clock = createClock(manager)
  const cache = scene.cache.audio
  const controller = new AbortController()
  const voices = new Map<Phaser.Sound.WebAudioSound, Phaser.Tweens.Tween | undefined>()
  let disposed = false

  try {
    const legacyMute = localStorage.getItem(legacyMuteKey)
    muteMusic.checked = (localStorage.getItem(musicMuteKey) ?? legacyMute) === 'true'
    muteEffects.checked = (localStorage.getItem(effectsMuteKey) ?? legacyMute) === 'true'
  } catch {
    // The setting remains usable for this visit.
  }

  // Keep a complete Pass cue (including one croak variant) in the game bundle.
  const bundled = new Map([
    ['cozy_cancel_01', passUrl],
    ['Frog_Jump_02_Medium', jumpUrl],
    ['Frog_Croak_Medium', croakUrl],
  ])

  async function loadSample(path: string, url: string, signal: AbortSignal) {
    const key = path.split('/').pop()!.replace(/\.[^.]+$/, '')
    if (cache.exists(key)) return
    const inline = bundled.get(key)
    const response = inline ? await fetch(inline) : await fetch(url, { signal })
    if (!response.ok) return
    const buffer = await context.decodeAudioData(await response.arrayBuffer())
    if (!disposed && (!signal.aborted || inline)) cache.add(key, buffer)
  }

  async function load() {
    const { signal } = controller
    const timeout = window.setTimeout(() => controller.abort(), 5000)
    const musicReady = new Promise<void>(resolve => {
      const settle = () => {
        music.removeEventListener('canplay', settle)
        music.removeEventListener('error', settle)
        signal.removeEventListener('abort', settle)
        resolve()
      }
      music.addEventListener('canplay', settle)
      music.addEventListener('error', settle)
      signal.addEventListener('abort', settle)
      if (music.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA || music.error) settle()
    })
    // Count each check once, including missing or undecodable optional effects.
    const samples = Object.entries(files).map(([path, url]) =>
      (context ? loadSample(path, url, signal) : Promise.resolve()).finally(onSampleChecked))
    // A stalled media request or decoder must still release the loading screen.
    await Promise.race([
      new Promise<void>(resolve => signal.addEventListener('abort', () => resolve(), { once: true })),
      Promise.allSettled([musicReady, ...samples]),
    ])
    clearTimeout(timeout)
  }

  function stop() {
    clock.stop()
    stopVoices()
  }

  function stopVoices() {
    for (const [sound, tween] of voices) {
      tween?.stop()
      sound.destroy()
    }
    voices.clear()
  }

  const music = new Audio()
  music.preload = 'auto'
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
    if (disposed) return
    if (inMenu && !muteMusic.checked && music.paused) void music.play().catch(() => {})
    if (muteEffects.checked || !context) return
    try {
      if (context.state !== 'running') await context.resume()
    } catch {
      // A later gesture can retry.
    }
  }

  function saveMute(key: string, checked: boolean) {
    try {
      localStorage.setItem(key, String(checked))
    } catch {
      // Private browsing can restrict storage.
    }
  }

  function changeMusicMute() {
    saveMute(musicMuteKey, muteMusic.checked)
    if (muteMusic.checked) music.pause()
    else if (inMenu) void music.play().catch(() => {})
  }

  function changeEffectsMute() {
    saveMute(effectsMuteKey, muteEffects.checked)
    if (muteEffects.checked) stop()
    else void unlock()
  }

  async function click(event: MouseEvent) {
    const button = event.target instanceof Element && event.target.closest('button')
    await unlock()
    if (button && !disposed && !muteEffects.checked && context?.state === 'running') {
      hit('soft_click_01', .16, 0)
    }
  }
  window.addEventListener('click', click)
  window.addEventListener('keydown', unlock)
  muteMusic.addEventListener('change', changeMusicMute)
  muteEffects.addEventListener('change', changeEffectsMute)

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

  function syncClock(remainingMs: number) {
    if (!disposed && !muteEffects.checked) clock.sync(remainingMs)
  }

  function play(cue: Cue) {
    if (disposed || muteEffects.checked || context?.state !== 'running') return
    stopVoices()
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
      case 'applause': return hit('Applause', .48, 0)
      case 'end':
        hit('Victory', .30, 0, [], .18)
        hit('Applause', .48, 0, [], .35)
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
    controller.abort()
    muteMusic.removeEventListener('change', changeMusicMute)
    muteEffects.removeEventListener('change', changeEffectsMute)
    stop()
  }

  void unlock()
  return { ready: load(), menu, unlock, play, syncClock, stop, destroy }
}
