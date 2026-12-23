import { sampleLine } from './banter'
import { createBoard } from './board'
import { bonce, moods } from './bonce'
import Phaser from 'phaser'
import { setupPlayOptions } from './play-options'
import { GuessingRound } from './round'
import { countdownCues, setupRoundAudio } from './round-audio'
import { recordBest } from './score'
import { setupTiltOptions, TiltGesture } from './tilt'
import { categories, difficulties, type Difficulty } from './word-lists'

document.querySelector('#mascot')!.innerHTML = bonce('smile')

const fullscreen = document.querySelector<HTMLButtonElement>('#fullscreen')!
if (document.fullscreenEnabled) {
  fullscreen.hidden = false
  document.addEventListener('fullscreenchange', () => {
    fullscreen.removeAttribute('title')
    fullscreen.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen')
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
const setup = document.querySelector<HTMLElement>('#setup')!
const form = setup.querySelector('form')!
const category = form.querySelector<HTMLSelectElement>('#category')!
const difficulty = form.querySelector<HTMLSelectElement>('#difficulty')!
const start = form.querySelector<HTMLButtonElement>('[type=submit]')!

const exitRound = document.querySelector<HTMLButtonElement>('#exit-round')!
const confirmExit = document.querySelector<HTMLDialogElement>('#confirm-exit')!

category.replaceChildren(...categories.map(({ name }, index) => new Option(name, String(index))))
difficulty.replaceChildren(...difficulties.map((level) => new Option(level)))

const star = 'M16 2 21 11 31 12 24 19 26 30 16 25 6 30 8 19 1 12 11 11Z'
const note = 'M12 20V6L29 2V21A5 5 0 1 1 25 16V10L16 12V25A5 5 0 1 1 12 20Z'
const icons: Record<string, string> = {
  Animals: 'M7 22Q16 6 25 22C32 34 18 27 16 27S0 34 7 22Z M2 13a3 4 0 1 0 6 0a3 4 0 1 0-6 0 M9 7a3 5 0 1 0 6 0a3 5 0 1 0-6 0 M18 7a3 5 0 1 0 6 0a3 5 0 1 0-6 0 M25 13a3 4 0 1 0 6 0a3 4 0 1 0-6 0',
  Movies: 'M3 12H29V29H3Z M3 12 2 6 28 1 29 7Z M8 5 12 10 M17 3 21 8 M3 18H29',
  Food: 'M3 15Q3 3 16 3T29 15Z M3 18H29V22H3Z M3 25H29Q29 30 24 30H8Q3 30 3 25Z',
  'British History': 'M5 24 2 6 11 14 16 3 21 14 30 6 27 24ZM5 28H27',
  'Rock Music': note, 'Pop Music': note, 'Dance Music': note,
}
function showCategory() {
  const name = categories[Number(category.value)].name
  document.querySelector('#category-icon')!.setAttribute('d', icons[name] ?? star)
}
category.addEventListener('change', showCategory)
showCategory()

class Round extends Phaser.Scene {
  private refreshRound?: () => void

  update() {
    this.refreshRound?.()
  }

  preload() {
    for (const mood of moods) {
      this.load.image(mood, 'data:image/svg+xml;base64,' + btoa(bonce(mood)))
    }
  }

  create() {
    const files = import.meta.glob<string>('./audio/*.{wav,mp3}', { eager: true, query: '?url', import: 'default' })
    const audio = setupRoundAudio(this, document.querySelector<HTMLInputElement>('#sound-muted')!, files)
    const board = createBoard(this, advance)
    const report = document.querySelector<HTMLElement>('#report')!
    const reportTitle = report.querySelector<HTMLElement>('#report-title')!
    const reportScore = report.querySelector('#report-score')!
    const reportBest = report.querySelector('#report-best')!
    const reportFrog = report.querySelector('#report-frog')!
    const reportBanter = report.querySelector('#report-banter')!
    const correctList = report.querySelector('#report-correct')!
    const passedList = report.querySelector('#report-passed')!
    const changeList = report.querySelector<HTMLButtonElement>('#change-list')!
    const playAgain = report.querySelector<HTMLButtonElement>('#play-again')!
    const changeReportList = () => advance(false)
    const replayReport = () => advance(true)
    changeList.addEventListener('click', changeReportList)
    playAgain.addEventListener('click', replayReport)
    let passes = 0
    let streak = 0
    let reactionUntil = 0
    let timerMood: 'smug' | 'sweat' | 'panic' | undefined
    let best = 0
    let round: GuessingRound | undefined
    let previousWord: string | undefined
    let exitPromptAt: number | undefined
    let words: readonly string[]
    let finished = false
    let starting = false
    let countdown: { deadline: number; seconds: number; duration: number } | undefined
    let active = true
    const tilt = new TiltGesture()
    let usedTilt = false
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
        streak = correct ? streak + 1 : 0
        reactionUntil = now + 650
        const mood = correct ? (streak > 1 ? 'streak' : 'cheer') : 'pass'
        const reaction = streak === 0 ? 'pass' : streak === 1 ? 'first' : streak === 2 ? 'second' : 'streak'
        timerMood = undefined
        board.react(mood, sampleLine(reaction), true)
        passes = correct ? 0 : passes + 1
        audio.play(correct ? 'correct' : passes === 1 ? 'pass' : passes === 2 ? 'confused' : 'angry')
      }
      render(now)
    }

    const orientation = matchMedia('(orientation: portrait)')
    const layout = () => {
      const sideways = orientation.matches && landscapePlay()
      const portrait = orientation.matches && !sideways
      const boardHeight = portrait ? 1050 : 540
      exitRound.hidden = !round || !setup.hidden || finished
      const buttonsVisible = !starting && !finished && (!tiltOptions.active || !usedTilt)
      // The media query can change before Phaser updates its cached parent bounds.
      this.scale.getParentBounds()
      this.scale.setGameSize(sideways ? boardHeight : 960, sideways ? 960 : boardHeight)
      // Phaser uses the same camera transform for rendering and pointer hit testing.
      this.cameras.main.centerOn(480, boardHeight / 2).setAngle(sideways ? 90 : 0)
      board.layout(portrait, buttonsVisible)
    }
    layout()
    function updateControls() {
      tilt.reset()
      layout()
    }
    function returnToSetup() {
      round = undefined
      usedTilt = false
      report.hidden = true
      setup.hidden = false
      audio.menu(true)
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
      audio.stop()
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
      usedTilt = false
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
      if ((!round && !countdown) || finished || exitPromptAt !== undefined || !setup.hidden || !tiltOptions.active || tiltOptions.dialog.open) return
      if (beta === null || gamma === null || !Number.isFinite(beta) || !Number.isFinite(gamma)) {
        if (usedTilt) updateTilt()
        else tilt.reset()
        return
      }
      const correct = tilt.sample(beta, gamma, performance.now())
      // A phone held still through the countdown may only report its next tilt.
      if (!round || correct === undefined) return
      if (!usedTilt) {
        usedTilt = true
        layout()
      }
      advance(correct)
    }
    exitRound.addEventListener('click', openExitPrompt)
    confirmExit.addEventListener('close', closeExitPrompt)
    window.addEventListener('deviceorientation', onOrientation)
    tiltOptions.dialog.addEventListener('close', updateControls)
    form.addEventListener('submit', submit)
    void audio.ready.then(() => {
      if (!active) return
      document.querySelector('#loading')?.remove()
      start.disabled = false
    })
    window.addEventListener('keydown', onKeyDown)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      active = false
      exitRound.hidden = true
      exitRound.removeEventListener('click', openExitPrompt)
      changeList.removeEventListener('click', changeReportList)
      playAgain.removeEventListener('click', replayReport)
      report.hidden = true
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
      audio.destroy()
    })

    async function startRound(deck: readonly string[]) {
      starting = true
      start.disabled = true
      passes = 0
      audio.menu(false)
      const audioReady = audio.unlock()
      const access = tiltOptions.requestAccess()
      if (access) await access
      if (!active) return

      audio.stop()
      usedTilt = false
      words = deck
      round = undefined
      finished = false
      report.hidden = true
      const preparation = {
        deadline: performance.now() + 3000,
        seconds: 3,
        duration: playOptions.durationSeconds,
      }
      countdown = preparation
      streak = reactionUntil = 0
      timerMood = undefined
      board.react('smug')
      ready(3)
      setup.hidden = true
      updateLandscape()
      void audioReady.then(() => {
        if (active && countdown === preparation && preparation.seconds === 3) audio.play('three')
      })
    }

    function ready(seconds: number) {
      const instruction = tiltOptions.active ? 'Hold your phone upright' : 'Hold the screen facing your teammates'
      board.show(String(seconds), 'GET READY', instruction)
    }

    function updateCountdown(now: number) {
      if (!countdown) return
      const seconds = Math.ceil((countdown.deadline - now) / 1000)
      if (seconds > 0) {
        if (seconds !== countdown.seconds) {
          countdown.seconds = seconds
          ready(seconds)
          board.react(seconds === 2 ? 'smile' : 'cheer')
          audio.play(countdownCues[seconds - 1])
        }
        return
      }

      audio.play('start')
      round = new GuessingRound(() => Phaser.Utils.Array.Shuffle([...words]), now, countdown.duration, previousWord)
      previousWord = undefined
      countdown = undefined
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
        const record = round.score > best
        const result = record ? 'best' : 'flat'
        saveBest(round.score)
        reportScore.textContent = `Score ${round.score}`
        reportBest.textContent = record ? 'New personal best!' : `Personal best • ${best}`
        reportFrog.innerHTML = bonce(result)
        reportBanter.textContent = sampleLine(result)
        for (const [list, words] of [[correctList, round.correctWords], [passedList, round.passedWords]] as const) {
          list.replaceChildren(...words.map((word) => {
            const item = document.createElement('li')
            item.textContent = word
            return item
          }))
        }
        report.hidden = false
        report.scrollTop = 0
        reportTitle.focus({ preventScroll: true })
        updateLandscape()
        return
      }

      audio.syncClock(remaining)
      // Sample once when the clock reaction appears, not on every animation frame.
      const urgency = seconds <= 3 ? 'panic' : seconds <= 10 ? 'sweat' : 'smug'
      if (now >= reactionUntil && timerMood !== urgency) {
        timerMood = urgency
        board.react(urgency, urgency === 'smug' ? '' : sampleLine(urgency))
      }
      board.show(round.word, 'TIME LEFT  ' + seconds + 's', 'Score  ' + round.score + '     •     Best  ' + best, seconds <= 10)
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
  transparent: true, scene: Round,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }
})
