import Phaser from 'phaser'
import { setupPlayOptions } from './play-options'
import { GuessingRound } from './round'
import { countdownCues, finalBeat, setupRoundAudio } from './round-audio'
import { recordBest } from './score'
import { setupTiltOptions, TiltGesture } from './tilt'
import { categories, difficulties, type Difficulty } from './word-lists'

const fullscreen = document.querySelector<HTMLButtonElement>('#fullscreen')!
if (document.fullscreenEnabled) {
  fullscreen.hidden = false
  document.addEventListener('fullscreenchange', () => {
    fullscreen.removeAttribute('title')
    fullscreen.textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen'
  })
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      // Browsers can deny fullscreen even when the API is available.
      fullscreen.title = 'Fullscreen request denied'
    }
  })
}

const tiltOptions = setupTiltOptions()
const playOptions = setupPlayOptions(tiltOptions.dialog)
const audio = setupRoundAudio(document.querySelector<HTMLInputElement>('#sound-muted')!)
const setup = document.querySelector<HTMLElement>('#setup')!
const form = setup.querySelector('form')!
const category = form.querySelector<HTMLSelectElement>('#category')!
const difficulty = form.querySelector<HTMLSelectElement>('#difficulty')!
const start = form.querySelector<HTMLButtonElement>('[type=submit]')!

const exitRound = document.querySelector<HTMLButtonElement>('#exit-round')!
const confirmExit = document.querySelector<HTMLDialogElement>('#confirm-exit')!

category.replaceChildren(...categories.map(({ name }, index) => new Option(name, String(index))))
difficulty.replaceChildren(...difficulties.map((level) => new Option(level)))

class Round extends Phaser.Scene {
  private refreshRound?: () => void

  update() {
    this.refreshRound?.()
  }

  create() {
    const ink = '#211949'
    const label = (x: number, y: number, value: string, size: number, color = ink) =>
      this.add.text(x, y, value, {
        fontFamily: 'Arial, sans-serif', fontStyle: 'bold', fontSize: size, color
      }).setOrigin(0.5)

    const title = label(480, 65, '🐸 Boncesense', 32, '#c9baff')
    const board = this.add.graphics()
    const status = label(480, 163, '', 24, '#674bc8')
    const prompt = label(480, 247, '', 82)
    const hint = label(480, 332, 'Hold the screen facing your teammates', 24)
    let best = 0
    let round: GuessingRound | undefined
    let previousWord: string | undefined
    let exitPromptAt: number | undefined
    let words: readonly string[]
    let lastBeat = -1
    let finished = false
    let starting = false
    let countdown: { deadline: number; seconds: number; duration: number } | undefined
    let active = true
    const tilt = new TiltGesture()
    let receivedMotion = false
    let buttonsVisible = true
    let orientationLocked = false
    let requestingOrientation = false
    const screenOrientation = screen.orientation as (ScreenOrientation & {
      lock?: (orientation: 'landscape') => Promise<void>
    }) | undefined

    const landscapePlay = () => setup.hidden && !finished && playOptions.landscape.checked
    const canLockOrientation = () => landscapePlay() && Boolean(document.fullscreenElement)

    async function updateOrientationLock() {
      if (!canLockOrientation()) {
        if (orientationLocked) screenOrientation?.unlock?.()
        orientationLocked = false
        return
      }
      if (orientationLocked || requestingOrientation || !screenOrientation?.lock) return
      requestingOrientation = true
      try {
        await screenOrientation.lock('landscape')
        orientationLocked = canLockOrientation()
        if (!orientationLocked) screenOrientation.unlock?.()
      } catch {
        // The board rotates within the portrait viewport when locking is unavailable.
      } finally {
        requestingOrientation = false
      }
    }

    function saveBest(score: number) {
      best = Math.max(best, score)
      try {
        best = recordBest(best, localStorage)
      } catch {
        // Storage may be blocked. Keep the session record in memory.
      }
    }

    function advance(correct: boolean) {
      if (!round || !setup.hidden || starting || exitPromptAt !== undefined || tiltOptions.dialog.open) return
      if (finished) {
        if (correct) void startRound(words)
        else {
          returnToSetup()
        }
        return
      }

      const now = performance.now()
      if (round.secondsRemaining(now) > 0) {
        round.answer(correct, now)
        audio.play(correct ? 'correct' : 'pass')
      }
      render(now)
    }

    const button = (x: number, color: number, text: string, correct: boolean) => {
      const zone = this.add.zone(x, 462, 380, 84).setInteractive({ useHandCursor: true })
        .on('pointerup', () => { if (buttonsVisible) advance(correct) })
      const caption = label(x, 462, text, 30)
      const layout = (portrait: boolean, visible: boolean) => {
        const y = portrait ? 875 : 462
        const height = portrait ? 148 : 84
        if (visible) board.fillStyle(color).fillRoundedRect(x - 190, y - height / 2, 380, height, 26)
        if (visible) zone.setInteractive({ useHandCursor: true })
        else zone.disableInteractive()
        zone.setY(y).setSize(380, height)
        caption.setVisible(visible).setY(y).setFontSize(portrait ? 48 : 30)
      }
      return { caption, layout }
    }
    const left = button(274, 0xffa897, '←   Pass', false)
    const right = button(686, 0xbdf683, 'Got it   →', true)
    const pass = left.caption
    const got = right.caption

    const orientation = matchMedia('(orientation: portrait)')
    const layout = () => {
      const sideways = orientation.matches && landscapePlay()
      const portrait = orientation.matches && !sideways
      const boardHeight = portrait ? 1050 : 540
      exitRound.hidden = !round || !setup.hidden || finished
      buttonsVisible = !starting && (finished || !tiltOptions.active || !receivedMotion)
      // The media query can change before Phaser updates its cached parent bounds.
      this.scale.getParentBounds()
      this.scale.setGameSize(sideways ? boardHeight : 960, sideways ? 960 : boardHeight)
      // Phaser uses the same camera transform for rendering and pointer hit testing.
      this.cameras.main.centerOn(480, boardHeight / 2).setAngle(sideways ? 90 : 0)
      title.setY(portrait ? 140 : 65).setFontSize(portrait ? 54 : 32)
      const top = portrait ? 235 : 112
      const height = portrait ? (buttonsVisible ? 475 : 635) : (buttonsVisible ? 266 : 365)
      board.clear()
      board.fillStyle(0x8672ed).fillRoundedRect(84, top + 11, 792, height, 36)
      board.fillStyle(0xfff7e6).fillRoundedRect(84, top, 792, height, 36)
      status.setY(portrait ? 325 : 163).setFontSize(portrait ? 46 : 24)
      prompt.setY(portrait ? (buttonsVisible ? 475 : 555) : (buttonsVisible ? 247 : 287))
      hint.setY(portrait ? (buttonsVisible ? 620 : 750) : (buttonsVisible ? 332 : 400)).setFontSize(portrait ? 46 : 24)
      left.layout(portrait, buttonsVisible)
      right.layout(portrait, buttonsVisible)
    }
    layout()
    function updateControls() {
      tilt.reset()
      layout()
    }
    function returnToSetup() {
      round = undefined
      receivedMotion = false
      setup.hidden = false
      updateLandscape()
      category.focus()
    }
    function openExitPrompt() {
      if (exitRound.hidden || !round || exitPromptAt !== undefined || tiltOptions.dialog.open) return
      const now = performance.now()
      if (round.millisecondsRemaining(now) === 0) {
        render(now)
        return
      }
      exitPromptAt = now
      confirmExit.returnValue = ''
      confirmExit.showModal()
    }
    function closeExitPrompt() {
      if (exitPromptAt === undefined || !round) return
      const pausedAt = exitPromptAt
      exitPromptAt = undefined
      if (confirmExit.returnValue === 'exit') {
        previousWord = round.word
        audio.stop()
        returnToSetup()
      } else {
        round.extend(performance.now() - pausedAt)
        updateControls()
      }
    }
    function updateLandscape() {
      updateControls()
      void updateOrientationLock()
    }
    orientation.addEventListener('change', updateControls)
    document.addEventListener('fullscreenchange', updateLandscape)
    playOptions.landscape.addEventListener('change', updateLandscape)
    function updateTilt() {
      receivedMotion = false
      updateControls()
    }
    tiltOptions.toggle.addEventListener('change', updateTilt)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || !setup.hidden || exitPromptAt !== undefined || tiltOptions.dialog.open) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      advance(event.key === 'ArrowRight')
    }
    const submit = (event: SubmitEvent) => {
      event.preventDefault()
      if (starting) return
      const selected = categories[Number(category.value)]
      void startRound(selected.words[difficulty.value as Difficulty])
    }

    const onOrientation = ({ beta, gamma }: DeviceOrientationEvent) => {
      if (!round || finished || starting || exitPromptAt !== undefined || !setup.hidden || !tiltOptions.active || tiltOptions.dialog.open) return
      const usable = beta !== null && gamma !== null && Number.isFinite(beta) && Number.isFinite(gamma)
      if (usable !== receivedMotion) {
        receivedMotion = usable
        layout()
      }
      if (!usable) {
        tilt.reset()
        return
      }
      const correct = tilt.sample(beta, gamma, performance.now())
      if (correct !== undefined) advance(correct)
    }
    exitRound.addEventListener('click', openExitPrompt)
    confirmExit.addEventListener('close', closeExitPrompt)
    window.addEventListener('deviceorientation', onOrientation)
    tiltOptions.dialog.addEventListener('close', updateControls)
    form.addEventListener('submit', submit)
    start.disabled = false
    window.addEventListener('keydown', onKeyDown)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      active = false
      exitRound.hidden = true
      exitRound.removeEventListener('click', openExitPrompt)
      confirmExit.removeEventListener('close', closeExitPrompt)
      confirmExit.close()
      orientation.removeEventListener('change', updateControls)
      document.removeEventListener('fullscreenchange', updateLandscape)
      playOptions.landscape.removeEventListener('change', updateLandscape)
      tiltOptions.toggle.removeEventListener('change', updateTilt)
      finished = true
      void updateOrientationLock()
      window.removeEventListener('deviceorientation', onOrientation)
      tiltOptions.dialog.removeEventListener('close', updateControls)
      form.removeEventListener('submit', submit)
      start.disabled = true
      window.removeEventListener('keydown', onKeyDown)
      this.refreshRound = undefined
      audio.stop()
    })

    async function startRound(deck: readonly string[]) {
      starting = true
      start.disabled = true
      const audioReady = audio.unlock()
      const access = tiltOptions.requestAccess()
      if (access) await access
      if (!active) return

      audio.stop()
      receivedMotion = false
      words = deck
      round = undefined
      finished = false
      const preparation = {
        deadline: performance.now() + 3000,
        seconds: 3,
        duration: playOptions.durationSeconds,
      }
      countdown = preparation
      status.setText('GET READY')
      prompt.setFontSize(82).setText('3')
      hint.setText('Hold the screen facing your teammates')
      setup.hidden = true
      updateLandscape()
      void audioReady.then(() => {
        if (active && countdown === preparation && preparation.seconds === 3) audio.play('three')
      })
    }

    function updateCountdown(now: number) {
      if (!countdown) return
      const seconds = Math.ceil((countdown.deadline - now) / 1000)
      if (seconds > 0) {
        if (seconds !== countdown.seconds) {
          countdown.seconds = seconds
          prompt.setText(String(seconds))
          audio.play(countdownCues[seconds - 1])
        }
        return
      }

      audio.play('start')
      round = new GuessingRound(() => Phaser.Utils.Array.Shuffle([...words]), now, countdown.duration, previousWord)
      previousWord = undefined
      countdown = undefined
      lastBeat = -1
      pass.setText('←   Pass')
      got.setText('Got it   →')
      start.disabled = false
      starting = false
      layout()
      render(now)
    }

    function render(now: number) {
      if (!round) return
      const remaining = round.millisecondsRemaining(now)
      const seconds = Math.ceil(remaining / 1000)
      if (seconds === 0) {
        finished = true
        audio.stop()
        audio.play('end')
        saveBest(round.score)
        status.setText('ROUND COMPLETE  •  0s')
        prompt.setFontSize(82).setText(String(round.score))
        hint.setText('Personal best  •  ' + best)
        pass.setText('Change list')
        got.setText('Play again')
        updateLandscape()
        return
      }

      const beat = finalBeat(remaining)
      if (beat !== lastBeat) {
        audio.play('beat')
        lastBeat = beat
      }
      status.setText('TIME LEFT  ' + seconds + 's')
      if (prompt.text !== round.word) {
        prompt.setFontSize(82).setText(round.word)
        if (prompt.width > 720) prompt.setFontSize(Math.floor(82 * 720 / prompt.width))
      }
      hint.setText('Score  ' + round.score + '     •     Best  ' + best)
    }

    saveBest(0)
    this.refreshRound = () => {
      const now = performance.now()
      if (countdown) updateCountdown(now)
      else if (!finished && exitPromptAt === undefined) render(now)
    }
  }
}

new Phaser.Game({
  type: Phaser.CANVAS, parent: 'game', width: 960, height: 540,
  backgroundColor: '#211949', scene: Round,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }
})
