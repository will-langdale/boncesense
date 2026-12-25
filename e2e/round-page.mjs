import assert from 'node:assert/strict'
import { wordListCatalogue } from '../src/word-lists.ts'
import { browserPage } from './browser-fixture.mjs'

export async function roundPage(t, { reducedMotion = 'no-preference', savedBest, tilt = false } = {}) {
  const { page, url } = await browserPage(t, {
    viewport: { width: 960, height: 540 }, hasTouch: true, reducedMotion,
  })
  await page.addInitScript(({ best, tilt }) => {
    if (best !== undefined) localStorage.setItem('boncesense.best', best)
    if (!tilt) localStorage.setItem('boncesense.tilt', 'false')
  }, { best: savedBest, tilt })
  const errors = []
  t.after(() => assert.deepEqual(errors, []))
  page.on('pageerror', (error) => errors.push(error.message))
  await page.clock.install()
  await page.addInitScript(() => {
    // Capture even short reveals before the simulated clock advances.
    window.reveals = []
    new MutationObserver(() => {
      const wipe = document.querySelector('#wipe')
      const [sweep] = wipe.getAnimations()
      if (!sweep) return
      window.reveals.push(wipe.dataset.screen)
      if (wipe.dataset.screen === 'play' && !window.countdownTiming) {
        const timing = window.countdownTiming = {}
        function sampleCountdown(time) {
          if (sweep.playState === 'idle') timing.revealedAt ??= time
          if (window.gamePrompt === '3' && timing.revealedAt === undefined) timing.previewed = true
          if (window.gamePrompt === '2') timing.twoAt = time
          else requestAnimationFrame(sampleCountdown)
        }
        requestAnimationFrame(sampleCountdown)
      }
      if (wipe.dataset.screen !== 'report' || window.sweepFrames) return

      // The leading strip must be visible before the outgoing board changes.
      const report = document.querySelector('#report')
      const frog = document.querySelector('#report-frog')
      const bounds = wipe.getBoundingClientRect()
      window.startedOnBoard = report.hidden && bounds.right > 0 && bounds.right < innerWidth
      window.sweepFrames = []
      function sampleEdge() {
        if (sweep.playState === 'idle') return
        const bounds = wipe.getBoundingClientRect()
        const edge = bounds.left + (bounds.width - wipe.offsetWidth) / 2
        if (!report.hidden && window.coverReady === undefined) {
          window.coverReady = edge <= 0 && getComputedStyle(frog).animationPlayState.startsWith('paused')
        }
        if (edge >= 0 && edge <= innerWidth) window.sweepFrames.push(sweep.currentTime)
        requestAnimationFrame(sampleEdge)
      }
      requestAnimationFrame(sampleEdge)
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-screen'] })

    const NativeAudio = window.Audio
    window.Audio = class extends NativeAudio {
      constructor() {
        super()
        this.onplaying = () => { window.menuPlaying = true }
        this.onpause = () => { window.menuPlaying = false }
      }
    }
    window.soundDurations = []
    window.clicks = 0
    window.clocks = []
    const startSound = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      startSound.apply(this, args)
      if (this.buffer.duration < .1) return window.clicks++
      if (this.loop) {
        window.clocks.push(this)
        return
      }
      window.soundDurations.push(Math.round(this.buffer.duration * 1000))
    }

    // Phaser draws its labels into separate canvases, so they have no DOM locators.
    const labels = new Map()
    window.gameLabels = labels
    Object.defineProperty(window, 'gamePrompt', {
      get: () => document.querySelector('#game canvas')?.getAttribute('aria-label') ?? '',
    })
    const fillText = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
      fillText.call(this, text, ...args)
      labels.set(this.canvas, text)
    }
  })

  assert.equal(new URL(url).pathname, '/boncesense/codex-game-42/')
  const label = (expected) => page.waitForFunction(
    (text) => Array.from(window.gameLabels.values()).includes(text),
    expected,
  )
  const timeLeft = () => page.evaluate(() => {
    const timer = [...window.gameLabels.values()].find(text => text.startsWith('TIME LEFT'))
    return Number(timer.match(/(\d+)s/)[1])
  })
  const sounds = () => page.evaluate(() => window.soundDurations)
  const waitForSounds = async count => {
    try {
      await page.waitForFunction(expected => window.soundDurations.length >= expected, count)
    } catch (error) {
      throw new Error(`Expected ${count} sounds, recorded durations: ${await sounds()}`, { cause: error })
    }
  }
  const best = () => page.evaluate(() => localStorage.getItem('boncesense.best'))
  const options = page.getByRole('button', { name: 'Options', exact: true })
  const tools = page.getByRole('button', { name: 'Round tools', exact: true })
  const drawer = page.getByRole('dialog', { name: 'Round tools', exact: true })
  const openOptions = async () => {
    if (await tools.isVisible() && !await drawer.isVisible()) await tools.tap()
    await options.tap()
  }
  const done = page.getByRole('button', { name: 'Done' })
  const landscape = page.getByRole('checkbox', { name: 'Landscape play' })
  const canvas = page.locator('#game canvas')
  const report = page.getByRole('region', { name: 'Round complete' })
  const playAgain = report.getByRole('button', { name: 'Play again' })
  const changeList = report.getByRole('button', { name: 'Change list' })
  const tapLandscape = async (x, y) => {
    const board = await canvas.boundingBox()
    await canvas.tap({ position: { x: board.width * x / 960, y: board.height * y / 540 } })
  }
  const start = page.getByRole('button', { name: 'Start Game' })
  const category = page.getByRole('button', { name: /^Category/ })
  const lists = page.getByRole('dialog', { name: 'Word lists' })
  const chooseList = async (name) => {
    await category.click()
    const choice = lists.getByRole('button', { name, exact: true })
    const icon = await choice.locator('svg path').getAttribute('d')
    await choice.click()
    assert.equal(await page.locator('#setup .category-icon path').getAttribute('d'), icon)
  }
  const difficulty = page.getByLabel('Difficulty')
  const prompt = () => page.evaluate(() => window.gamePrompt)
  // Animals / Easy is the default plain-text deck used by the basic round.
  const [animals] = wordListCatalogue.categories
  const assertWord = async (level) => {
    const word = await prompt()
    assert.ok(animals.words[level].includes(word), `${word} should be in Animals / ${level}`)
    return word
  }

  const finishCountdown = async () => {
    await label('GET READY')
    await page.locator('#wipe.preparing').waitFor({ state: 'detached' })
    for (let beat = 0; beat < 3; beat++) await page.clock.fastForward(1_050)
  }
  return {
    page, url, label, timeLeft, sounds, waitForSounds, best, options, tools, drawer,
    openOptions, done, landscape, canvas, report, playAgain, changeList, tapLandscape,
    start, category, chooseList, difficulty, prompt, assertWord, finishCountdown,
  }
}
