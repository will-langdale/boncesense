import { cancelTransition, transition } from './transition'
import { setupCalibration } from './calibration'
import { gestures, gestureArt } from './gestures'
import { sampleLine } from './banter'
import { createBoard } from './board'
import { bonce, moods } from './bonce'
import Phaser from 'phaser'
import { setupPlayOptions } from './play-options'
import { GuessingRound } from './round'
import { countdownCues, setupRoundAudio } from './round-audio'
import { recordBest, resetBest } from './score'
import { orientationFacingUp, setupTiltOptions, TiltGesture } from './tilt'
import { wordListCatalogue, difficulties, type Difficulty } from './word-lists'

document.querySelector('#mascot')!.innerHTML = bonce('smile') + bonce('streak')

const tools = document.querySelector<HTMLButtonElement>('#round-tools')!
const resultsOptions = document.querySelector<HTMLButtonElement>('#results-options')!
const drawer = document.querySelector<HTMLDialogElement>('#round-drawer')!
tools.addEventListener('click', () => drawer.showModal())
drawer.addEventListener('click', event => {
  const bounds = drawer.getBoundingClientRect()
  const outside = event.target === drawer && (event.clientX < bounds.left || event.clientX > bounds.right ||
    event.clientY < bounds.top || event.clientY > bounds.bottom)
  if (outside || (event.target instanceof Element &&
      event.target.closest('#close-drawer, #round-options, #exit-round'))) drawer.close()
}, { capture: true })

const fullscreenButtons = document.querySelectorAll<HTMLButtonElement>('.fullscreen')
if (document.fullscreenEnabled) {
  function updateFullscreen() {
    for (const button of fullscreenButtons) {
      button.removeAttribute('title')
      button.textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen'
    }
  }

  document.addEventListener('fullscreenchange', updateFullscreen)
  for (const button of fullscreenButtons) {
    button.hidden = false
    button.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      } catch {
        button.title = 'Fullscreen request denied'
      }
    })
  }
  updateFullscreen()
}

function mirrorCheckbox(setting: HTMLInputElement, shortcut: string) {
  const quick = document.querySelector<HTMLInputElement>(shortcut)!
  const sync = () => { quick.checked = setting.checked }
  setting.addEventListener('change', sync)
  quick.addEventListener('change', () => {
    setting.checked = quick.checked
    setting.dispatchEvent(new Event('change', { bubbles: true }))
  })
  sync()
  return sync
}

const tiltOptions = setupTiltOptions()
mirrorCheckbox(tiltOptions.toggle, '#quick-tilt')
const muteMusic = document.querySelector<HTMLInputElement>('#music-muted')!
const muteEffects = document.querySelector<HTMLInputElement>('#sound-muted')!
const syncMusicMute = mirrorCheckbox(muteMusic, '#quick-mute-music')
const syncEffectsMute = mirrorCheckbox(muteEffects, '#quick-mute-effects')
const playOptions = setupPlayOptions(tiltOptions.dialog)
mirrorCheckbox(playOptions.landscape, '#quick-landscape')
const setup = document.querySelector<HTMLElement>('#setup')!
const form = setup.querySelector('form')!
const category = form.querySelector<HTMLButtonElement>('#category')!
const difficulty = form.querySelector<HTMLSelectElement>('#difficulty')!
const start = form.querySelector<HTMLButtonElement>('[type=submit]')!
const resetHighScore = document.querySelector<HTMLButtonElement>('#reset-high-score')!
const resetStatus = document.querySelector<HTMLElement>('#reset-score-status')!

const exitRound = document.querySelector<HTMLButtonElement>('#exit-round')!
const confirmExit = document.querySelector<HTMLDialogElement>('#confirm-exit')!

const { categories, topics, modes, locale, difficultyLabels } = wordListCatalogue
let selected = categories[0]
difficulty.replaceChildren(...difficulties.map(level => new Option(difficultyLabels[level], level)))

const star = 'M16 2 21 11 31 12 24 19 26 30 16 25 6 30 8 19 1 12 11 11Z'
const note = 'M12 20V6L29 2V21A5 5 0 1 1 25 16V10L16 12V25A5 5 0 1 1 12 20Z'
const icons: Record<string, string> = {
  animals: 'M7 22Q16 6 25 22C32 34 18 27 16 27S0 34 7 22Z M2 13a3 4 0 1 0 6 0a3 4 0 1 0-6 0 M9 7a3 5 0 1 0 6 0a3 5 0 1 0-6 0 M18 7a3 5 0 1 0 6 0a3 5 0 1 0-6 0 M25 13a3 4 0 1 0 6 0a3 4 0 1 0-6 0',
  movies: 'M3 12H29V29H3Z M3 12 2 6 28 1 29 7Z M8 5 12 10 M17 3 21 8 M3 18H29',
  food: 'M3 15Q3 3 16 3T29 15Z M3 18H29V22H3Z M3 25H29Q29 30 24 30H8Q3 30 3 25Z',
  'british-history': 'M5 24 2 6 11 14 16 3 21 14 30 6 27 24ZM5 28H27',
  'rock-music': note, 'pop-music': note, 'dance-music': note,
}
const categoryIcon = form.querySelector<SVGSVGElement>('.category-icon')!
function setIcon(svg: SVGSVGElement, list: typeof selected) {
  svg.querySelector('path')!.setAttribute('d', icons[list.id] ?? (list.mode === 'sing' ? note : star))
}

function showCategory() {
  const { name } = selected
  category.textContent = name
  setIcon(categoryIcon, selected)
}
showCategory()

const lists = document.querySelector<HTMLDialogElement>('#lists')!
const search = lists.querySelector('input')!
const topic = lists.querySelector<HTMLSelectElement>('#list-topic')!
const mode = lists.querySelector<HTMLSelectElement>('#list-mode')!
const results = lists.querySelector<HTMLElement>('#list-results')!
const summary = lists.querySelector('[role=status]')!
const clearFilters = lists.querySelector<HTMLButtonElement>('#clear-lists')!
const alphabetical = [...categories].sort((a, b) => a.name.localeCompare(b.name, locale))
for (const { id, label } of topics) topic.add(new Option(label, id))
for (const { id, label } of modes) mode.add(new Option(label, id))

function filterLists() {
  const query = search.value.trim().toLocaleLowerCase(locale)
  const matches = alphabetical.filter(list =>
    (!topic.value || list.topic === topic.value) &&
    (!mode.value || list.mode === mode.value) &&
    list.name.toLocaleLowerCase(locale).includes(query))
  clearFilters.hidden = !search.value && !topic.value && !mode.value
  summary.textContent = matches.length === 0 ? 'No matching lists'
    : matches.length === 1 ? '1 list' : `${matches.length} lists`
  results.replaceChildren(...matches.map(list => {
    const button = document.createElement('button')
    const icon = categoryIcon.cloneNode(true) as SVGSVGElement
    setIcon(icon, list)
    const title = document.createElement('span')
    title.id = `word-list-name-${list.id}`
    title.textContent = list.name
    button.setAttribute('aria-labelledby', title.id)
    button.append(icon, title)
    const detail = document.createElement('small')
    const { instruction, topicLabel, modeLabel } = list
    const labels = `${topicLabel} · ${modeLabel}`
    detail.id = `word-list-detail-${list.id}`
    detail.textContent = instruction ? `${labels}. ${instruction}` : labels
    button.setAttribute('aria-describedby', detail.id)
    button.append(detail)
    if (list === selected) button.setAttribute('aria-current', 'true')
    button.onclick = () => {
      selected = list
      showCategory()
      lists.close()
    }
    return button
  }))
  results.scrollTop = 0
}

function resetLists() {
  search.value = topic.value = mode.value = ''
  filterLists()
}

category.onclick = () => {
  resetLists()
  lists.showModal()
}
search.oninput = topic.onchange = mode.onchange = filterLists
clearFilters.onclick = () => {
  resetLists()
  topic.focus()
}
lists.querySelector<HTMLButtonElement>('#cancel-list')!.onclick = () => lists.close()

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
    const loading = document.querySelector<HTMLElement>('#loading')!
    const meter = loading.querySelector('progress')!
    // The scene is ready. Count the remaining samples, audio setup and tilt check.
    meter.max = Object.keys(files).length + 3
    meter.value = 1
    const checked = () => {
      if (meter.value < meter.max) meter.value++
    }
    const audio = setupRoundAudio(this, { muteMusic, muteEffects }, files, checked)
    syncMusicMute()
    syncEffectsMute()
    const game = this.game
    const board = createBoard(this, advance)
    const report = document.querySelector<HTMLElement>('#report')!
    const reportTitle = report.querySelector<HTMLElement>('#report-title')!
    const reportScore = report.querySelector('#report-score')!
    const reportBest = report.querySelector('#report-best')!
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
    let countdown: { deadline?: number; seconds: number; duration: number } | undefined
    let active = true
    const tilt = new TiltGesture()
    let hasOrientation = false
    let reading: { facingUp: number; at: number; source: 'orientation' | 'motion' } | undefined
    let orientationLocked = false
    let requestingOrientation = false
    const screenOrientation = screen.orientation as (ScreenOrientation & {
      lock?: (orientation: 'landscape') => Promise<void>
    }) | undefined

    let calibrating = false
    const landscapePlay = () => setup.hidden && (calibrating || !finished) && playOptions.landscape.checked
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

    function resetHighScoreFromMenu() {
      if (!window.confirm('Reset your high score to 0?')) return
      best = 0
      resetStatus.hidden = false
      try {
        resetBest(localStorage)
        resetStatus.textContent = 'High score reset.'
      } catch {
        resetStatus.textContent = 'High score reset for this visit. Browser storage could not be cleared.'
      }
    }

    function advance(correct: boolean) {
      if (calibrating || !round || !setup.hidden || starting || exitPromptAt !== undefined || drawer.open || tiltOptions.dialog.open) return
      if (finished) {
        if (report.hidden) return
        if (correct) startRound(words)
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
    const calibration = setupCalibration(tiltOptions, board, audio, running => {
      calibrating = running
      setup.hidden = running || finished
      report.hidden = running || !finished
      audio.menu(false)
      if (running) void audio.unlock()
      updateLandscape()
    }, () => audio.menu(!finished))
    const placeTools = () => {
      if (calibrating) calibration.align(this.game.canvas.getBoundingClientRect())
      const button = tools
      if (button.hidden) return
      const bounds = this.game.canvas.getBoundingClientRect()
      const sideways = document.body.classList.contains('sideways-round')
      const portrait = orientation.matches && !sideways
      const { x, y } = board.toolsAnchor(portrait)
      const left = bounds.left + bounds.width * (sideways ? (540 - y) / 540 : x / 960)
      const top = bounds.top + bounds.height * (sideways ? x / 960 : y / (portrait ? 1050 : 540))
      button.style.left = `${left}px`
      button.style.top = `${top}px`
    }
    this.scale.on(Phaser.Scale.Events.RESIZE, placeTools)
    const layout = () => {
      const sideways = orientation.matches && landscapePlay()
      const portrait = orientation.matches && !sideways
      const boardHeight = portrait ? 1050 : 540
      tools.hidden = calibrating || !round || !setup.hidden || finished
      resultsOptions.hidden = calibrating || !setup.hidden || !finished
      document.body.classList.toggle('sideways-round', sideways)
      if (tools.hidden && drawer.open) drawer.close()
      // The menu and report are DOM screens. Avoid resizing and drawing the
      // hidden Phaser board (including measuring the last word) during a wipe.
      const onBoard = setup.hidden && report.hidden
      this.cameras.main.setVisible(onBoard)
      if (!onBoard) return
      const buttonsVisible = !calibrating && !starting && !finished && !tiltOptions.active
      // The media query can change before Phaser updates its cached parent bounds.
      const boundsChanged = this.scale.getParentBounds()
      const width = sideways ? boardHeight : 960
      const height = sideways ? 960 : boardHeight
      // setGameSize resets the canvas even when only its CSS size changed.
      if (this.scale.width !== width || this.scale.height !== height) {
        this.scale.setGameSize(width, height)
      } else if (boundsChanged) {
        this.scale.refresh()
      }
      // Phaser uses the same camera transform for rendering and pointer hit testing.
      this.cameras.main.centerOn(480, boardHeight / 2).setAngle(sideways ? 90 : 0)
      board.layout(portrait, buttonsVisible, finished && !calibrating)
      placeTools()
    }
    layout()
    function updateControls() {
      tilt.reset()
      layout()
    }
    function returnToSetup() {
      round = undefined
      audio.menu(true)
      transition('setup', () => {
        finished = false
        report.hidden = true
        setup.hidden = false
        updateLandscape()
        category.focus()
      })
    }
    function openExitPrompt() {
      if (tools.hidden || !round || finished || exitPromptAt !== undefined || drawer.open || tiltOptions.dialog.open) return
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
        tools.focus()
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
      layout()
      resumeTilt()
    }
    tiltOptions.toggle.addEventListener('change', updateTilt)
    const onKeyDown = (event: KeyboardEvent) => {
      if (calibrating || event.defaultPrevented || event.repeat || !setup.hidden || exitPromptAt !== undefined || drawer.open || tiltOptions.dialog.open) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      advance(event.key === 'ArrowRight')
    }
    const submit = (event: SubmitEvent) => {
      event.preventDefault()
      if (start.disabled) return
      startRound(selected.words[difficulty.value as Difficulty])
    }

    function sampleTilt(facingUp: number | undefined, now: number, source: 'orientation' | 'motion') {
      if (!tiltOptions.canRead()) return
      const wasAvailable = Boolean(reading)
      if (facingUp === undefined) {
        if (reading?.source !== source) return
        reading = undefined
        tilt.reset()
      } else {
        if (reading?.source !== source) tilt.reset()
        reading = { facingUp, at: now, source }
      }
      if (wasAvailable !== Boolean(reading)) {
        tiltOptions.setHasReadings(Boolean(reading))
        if (round && !finished) layout()
      }
      if (calibrating || facingUp === undefined || (!round && !countdown) || finished || exitPromptAt !== undefined ||
          !setup.hidden || !tiltOptions.active || drawer.open || tiltOptions.dialog.open) return
      const correct = tilt.sampleFacingUp(facingUp, now)
      if (round && correct !== undefined) advance(correct)
    }

    const onOrientation = ({ beta, gamma }: DeviceOrientationEvent) => {
      if (!tiltOptions.canRead()) return
      const now = performance.now()
      if (beta === null || gamma === null || !Number.isFinite(beta) || !Number.isFinite(gamma)) {
        hasOrientation = false
        sampleTilt(undefined, now, 'orientation')
        return
      }
      hasOrientation = true
      sampleTilt(orientationFacingUp(beta, gamma), now, 'orientation')
    }

    const onMotion = ({ accelerationIncludingGravity: gravity }: DeviceMotionEvent) => {
      const now = performance.now()
      if (hasOrientation) return
      if (!gravity || gravity.x === null || gravity.y === null || gravity.z === null) {
        sampleTilt(undefined, now, 'motion')
        return
      }
      const magnitude = Math.hypot(gravity.x, gravity.y, gravity.z)
      // Ignore samples far from normal gravity, such as a quick shake.
      if (magnitude >= 7 && magnitude <= 13) sampleTilt(gravity.z / magnitude, now, 'motion')
    }

    function resumeTilt() {
      tilt.reset()
      // Preserve a recent upright sample when a phone reports only changes.
      const now = performance.now()
      if (reading && now - reading.at < 500) tilt.sampleFacingUp(reading.facingUp, now)
    }

    exitRound.addEventListener('click', openExitPrompt)
    confirmExit.addEventListener('close', closeExitPrompt)
    window.addEventListener('deviceorientation', onOrientation)
    window.addEventListener('devicemotion', onMotion)
    drawer.addEventListener('close', resumeTilt)
    tiltOptions.dialog.addEventListener('close', resumeTilt)
    resetHighScore.addEventListener('click', resetHighScoreFromMenu)
    form.addEventListener('submit', submit)
    const tiltReady = Promise.resolve(tiltOptions.detectDuringLoading()).then(checked)
    void Promise.all([audio.ready, tiltReady]).then(() => {
      if (!active) return
      meter.value = meter.max
      setup.inert = false
      start.disabled = false
      loading.style.pointerEvents = 'none'
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        loading.remove()
      } else {
        const fade = loading.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 220, easing: 'ease-in', fill: 'forwards',
        })
        fade.onfinish = () => loading.remove()
      }
    })
    window.addEventListener('keydown', onKeyDown)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      cancelTransition()
      calibration.destroy()
      active = false
      tools.hidden = resultsOptions.hidden = true
      drawer.removeEventListener('close', resumeTilt)
      drawer.close()
      exitRound.removeEventListener('click', openExitPrompt)
      changeList.removeEventListener('click', changeReportList)
      playAgain.removeEventListener('click', replayReport)
      report.hidden = true
      confirmExit.removeEventListener('close', closeExitPrompt)
      confirmExit.close()
      orientation.removeEventListener('change', updateControls)
      this.scale.off(Phaser.Scale.Events.RESIZE, placeTools)
      document.removeEventListener('fullscreenchange', updateLandscape)
      playOptions.landscape.removeEventListener('change', updateLandscape)
      tiltOptions.toggle.removeEventListener('change', updateTilt)
      finished = true
      void updateOrientationLock()
      window.removeEventListener('deviceorientation', onOrientation)
      tiltOptions.dialog.removeEventListener('close', resumeTilt)
      resetHighScore.removeEventListener('click', resetHighScoreFromMenu)
      window.removeEventListener('devicemotion', onMotion)
      document.body.classList.remove('sideways-round')
      form.removeEventListener('submit', submit)
      start.disabled = true
      window.removeEventListener('keydown', onKeyDown)
      this.refreshRound = undefined
      audio.destroy()
    })

    function startRound(deck: readonly string[]) {
      starting = true
      start.disabled = true
      passes = 0
      audio.menu(false)
      const audioReady = audio.unlock()
      void tiltOptions.requestAccess()

      words = deck
      round = undefined
      finished = false
      const preparation: NonNullable<typeof countdown> = {
        seconds: 3,
        duration: playOptions.durationSeconds,
      }
      transition('play', () => {
        report.hidden = true
        countdown = preparation
        streak = reactionUntil = 0
        timerMood = undefined
        setup.hidden = true
        updateLandscape()
        board.react('smug')
        ready(3)
        resumeTilt()
      }, () => {
        preparation.deadline = performance.now() + 1000
        board.countIn()
        void audioReady.then(() => {
          if (active && countdown === preparation && preparation.seconds === 3) audio.play('three')
        })
      })
    }

    function ready(seconds: number) {
      const instruction = tiltOptions.active ? 'Hold your phone upright' : 'Hold the screen facing your teammates'
      board.show(String(seconds), 'GET READY', instruction)
    }

    function updateCountdown(now: number) {
      if (countdown?.deadline === undefined || now < countdown.deadline) return
      const seconds = --countdown.seconds
      if (seconds > 0) {
        countdown.deadline = now + 1000
        ready(seconds)
        board.countIn()
        board.react(seconds === 2 ? 'smile' : 'cheer')
        audio.play(countdownCues[seconds - 1])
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
        const completed = round
        // Hold the last card still while the tape travels over it. The wipe
        // uses the browser frame clock, independently of Phaser.
        if (drawer.open) drawer.close()
        game.pause()
        transition('report', () => {
          game.resume()
          reportScore.textContent = `Score ${completed.score}`
          reportBest.textContent = record ? 'New personal best!' : `Personal best • ${best}`
          reportBanter.textContent = sampleLine(result)
          const missedWords = [...completed.passedWords, completed.word]
          for (const [list, words] of [[correctList, completed.correctWords], [passedList, missedWords]] as const) {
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
        })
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

const guide = document.querySelector<HTMLDialogElement>('#guide')!
guide.querySelector('.moves')!.innerHTML = (Object.keys(gestures) as (keyof typeof gestures)[])
  .map(move => `<figure>${gestureArt(move)}<figcaption>${gestures[move]}</figcaption></figure>`)
  .join('')
document.querySelector('#open-guide')!.addEventListener('click', () => {
  guide.showModal()
  guide.scrollTop = 0
})
