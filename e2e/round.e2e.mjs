import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { wordListCatalogue, difficulties } from '../src/word-lists.ts'

const { categories } = wordListCatalogue

test('plays all categories and difficulties, including touch, keyboard, and optional tilt', { timeout: categories.length * 20_000 }, async (t) => {
  const server = await preview({
    base: '/boncesense/codex-game-42/',
    preview: { host: '127.0.0.1', port: 0, open: false },
  })
  t.after(async () => {
    const closed = once(server.httpServer, 'close')
    server.httpServer.close()
    server.httpServer.closeAllConnections()
    await closed
  })

  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 960, height: 540 }, hasTouch: true })
  page.setDefaultTimeout(5_000)
  const errors = []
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

  const url = server.resolvedUrls.local[0]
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
  const waitForSounds = (count) => page.waitForFunction(
    (expected) => window.soundDurations.length >= expected, count,
  )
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
  const [animals] = categories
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
  const hearCountdown = async (previousSounds) => {
    await label('GET READY')
    assert.equal(await prompt(), '3')
    await waitForSounds(previousSounds + 1)
    await page.keyboard.press('ArrowRight')
    assert.equal(await prompt(), '3')
    if (previousSounds === 0) {
      await page.clock.runFor(1_050)
      const { previewed, revealedAt, twoAt } = await page.evaluate(() => window.countdownTiming)
      assert.equal(previewed, true)
      // Sampling on animation frames allows one frame of measurement tolerance.
      assert.ok(twoAt - revealedAt >= 983, '3 should last a full beat after the wipe')
    } else {
      await page.clock.fastForward(1_050)
    }
    await label('2')
    await waitForSounds(previousSounds + 2)
    await page.clock.fastForward(1_050)
    await label('1')
    await waitForSounds(previousSounds + 3)
    await page.clock.fastForward(1_050)
    await label('TIME LEFT  60s')
    await waitForSounds(previousSounds + 5)
  }

  await page.goto(url)
  await start.waitFor()
  assert.equal(await page.getByRole('button', { name: 'Fullscreen', exact: true }).count(), 0)
  await page.clock.fastForward(61_000)
  assert.equal(await prompt(), '')
  assert.equal(await category.textContent(), 'Animals')
  await options.click()
  assert.equal(await landscape.isChecked(), true)
  await landscape.uncheck()
  await page.waitForFunction(() => window.menuPlaying)
  await done.click()
  await start.click()
  await hearCountdown(0)
  assert.equal(await page.evaluate(() => window.menuPlaying), false)
  await label('Score  0     •     Best  0')
  const firstCorrect = await prompt()
  await page.keyboard.press('ArrowRight')
  await label('Score  1     •     Best  0')
  await waitForSounds(5)
  const wordBeforePass = await assertWord('Easy')
  await page.clock.fastForward(10_000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForSelector('#game canvas[height="1050"]')
  const enter = drawer.getByRole('button', { name: 'Fullscreen', exact: true })
  const exit = drawer.getByRole('button', { name: 'Exit fullscreen' })
  await tools.click()
  await enter.click()
  await exit.click()
  await enter.click()
  await exit.waitFor()
  await openOptions()
  await page.locator('#options').getByRole('button', { name: 'Exit fullscreen' }).waitFor()
  await done.tap()
  await page.evaluate(() => document.exitFullscreen())
  await tools.click()
  await enter.waitFor()
  await page.evaluate(() => {
    document.documentElement.requestFullscreen = async () => { throw new Error('Denied') }
  })
  await enter.click()
  await page.waitForSelector('#quick-fullscreen[title="Fullscreen request denied"]')

  const quickLandscape = drawer.getByRole('checkbox', { name: 'Landscape play' })
  await quickLandscape.check()
  await openOptions()
  assert.equal(await landscape.isChecked(), true)
  await done.tap()
  await page.waitForSelector('#game canvas[width="540"][height="960"]')
  assert.equal(await page.evaluate(() => matchMedia('(orientation: portrait)').matches), true)
  assert.equal(await page.evaluate(() => document.fullscreenElement), null)
  assert.equal(await prompt(), wordBeforePass)
  await label('Score  1     •     Best  0')
  const beforeClockAdvance = await timeLeft()
  await page.clock.fastForward(5_000)
  assert.ok(await timeLeft() <= beforeClockAdvance - 5)
  // Clockwise rotation puts the left-hand Got it above the right-hand Pass.
  const rotatedBoard = await canvas.boundingBox()
  const sidewaysGear = await tools.boundingBox()
  assert.ok(sidewaysGear.x + sidewaysGear.width / 2 > rotatedBoard.x + rotatedBoard.width * .8)
  assert.ok(sidewaysGear.y + sidewaysGear.height / 2 < rotatedBoard.y + rotatedBoard.height / 2)
  await tools.tap()
  await page.waitForFunction(() => getComputedStyle(document.querySelector('#round-drawer')).rotate === '90deg')
  await openOptions()
  await page.waitForFunction(() => {
    const options = document.querySelector('#options')
    const { left, right, top, bottom } = options.getBoundingClientRect()
    return getComputedStyle(options).rotate === '90deg' &&
      left >= 0 && right <= innerWidth && top >= 0 && bottom <= innerHeight
  })
  await done.tap()
  await canvas.tap({ position: { x: rotatedBoard.width * 240 / 540, y: rotatedBoard.height * 845 / 960 } })
  await page.waitForFunction((word) => window.gamePrompt !== word, wordBeforePass)
  await label('Score  1     •     Best  0')
  const secondCorrect = await prompt()
  await canvas.tap({ position: { x: rotatedBoard.width * 240 / 540, y: rotatedBoard.height * 115 / 960 } })
  await label('Score  2     •     Best  0')
  const wordAfterRotate = await prompt()
  await page.setViewportSize({ width: 960, height: 540 })
  await page.waitForSelector('#game canvas[width="960"][height="540"]')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForSelector('#game canvas[width="540"][height="960"]')
  await openOptions()
  await landscape.uncheck()
  await done.tap()
  await page.waitForSelector('#game canvas[width="960"][height="1050"]')
  assert.equal(await prompt(), wordAfterRotate)
  await label('Score  2     •     Best  0')
  await page.setViewportSize({ width: 960, height: 540 })
  await page.waitForSelector('#game canvas[width="960"][height="540"]')
  assert.ok(await page.evaluate(() => window.clicks > 0))
  await waitForSounds(14)
  const [three, two, one, startSound, , correctSound, , , passSound, , , secondCorrectSound] = await sounds()
  assert.equal(new Set([three, two, one, startSound]).size, 4)
  assert.equal(correctSound, secondCorrectSound)
  assert.ok(correctSound > 850 && passSound > 500 && passSound < 600)
  assert.equal(await best(), null)

  await page.clock.fastForward(60_000)
  await report.waitFor()
  assert.deepEqual(await page.evaluate(() => window.reveals), ['play', 'report'])
  for (const selector of ['#report-frog', '#report-score', '.burst']) {
    assert.notEqual(await report.locator(selector).evaluate(el => getComputedStyle(el).animationName), 'none')
  }
  await page.waitForFunction(() => !document.querySelector('#wipe').getAnimations().length)
  assert.ok(await page.evaluate(() => window.startedOnBoard))
  assert.ok(await page.evaluate(() => window.coverReady))
  const visibleTime = await page.evaluate(() => window.sweepFrames.at(-1) - window.sweepFrames[0])
  assert.ok(await page.evaluate(() => window.sweepFrames.every((time, i, frames) =>
    !i || time - frames[i - 1] <= 51)), 'A slow frame skipped part of the wipe')
  assert.ok(visibleTime > 300, `Checker edge visible for only ${visibleTime} ms`)
  const frog = report.locator('#report-frog')
  assert.ok(await frog.evaluate(el => {
    const style = getComputedStyle(el)
    return style.animationPlayState.startsWith('running') && style.animationIterationCount.includes('infinite')
  }))
  assert.equal(await report.locator('#report-score').textContent(), 'Score 2')
  assert.deepEqual(await report.locator('#report-correct li').allTextContents(), [firstCorrect, secondCorrect])
  assert.deepEqual(await report.locator('#report-passed li').allTextContents(), [wordBeforePass, wordAfterRotate])
  await page.waitForFunction(() => document.querySelector('#report-frog').naturalWidth > 0)
  assert.equal(await best(), '2')
  await waitForSounds(22)
  const [victory, applause, ...finale] = (await sounds()).slice(14)
  assert.ok(victory > 7000 && applause > 6000 && applause < 6500)
  assert.equal(finale.length, 6)
  assert.ok(finale.every(duration => duration > 350))

  await playAgain.tap()
  assert.deepEqual(await page.evaluate(() => window.reveals), ['play', 'report', 'play'])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await hearCountdown(22)
  await label('Score  0     •     Best  2')
  assert.deepEqual((await sounds()).slice(22, 26), [three, two, one, startSound])
  await assertWord('Easy')

  const clocks = () => page.evaluate(() => window.clocks.length)
  const before = await clocks()
  assert.equal(before, 2)
  await page.clock.fastForward(45_050)
  await label('TIME LEFT  15s')
  assert.equal(await clocks(), before + 1)
  await page.clock.fastForward(8000)
  await label('TIME LEFT  7s')
  assert.equal(await clocks(), before + 2)
  const unansweredWord = await prompt()
  await page.clock.fastForward(7000)
  await report.waitFor()
  assert.equal(await report.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  assert.deepEqual(await page.evaluate(() => window.reveals), ['play', 'report', 'play'])
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.equal(await report.locator('#report-score').textContent(), 'Score 0')
  assert.equal(await report.getByText('No correct guesses this round.').isVisible(), true)
  assert.deepEqual(await report.locator('#report-passed li').allTextContents(), [unansweredWord])
  assert.ok((await sounds()).slice(-6).every(duration => duration > 350))
  const afterZeroScore = await sounds()
  await page.clock.fastForward(1_000)
  assert.deepEqual(await sounds(), afterZeroScore)

  const allWords = new Set()
  for (const level of difficulties) {
    const words = animals.words[level]
    assert.ok(words.length >= 50)
    for (const word of words) {
      assert.ok(!allWords.has(word.toLowerCase()), `Duplicate word: ${word}`)
      allWords.add(word.toLowerCase())
    }

    await page.clock.fastForward(60_000)
    await report.waitFor()
    await changeList.tap()
    assert.equal(await page.evaluate(() => window.reveals.at(-1)), 'setup')
    await difficulty.selectOption(level)
    await start.click()
    await finishCountdown()
    await label('Score  0     •     Best  2')

    // The canvas stays fixed for the whole deck. Tap the same physical point
    // each time instead of waiting for layout stability on hundreds of cards.
    const board = await canvas.boundingBox()
    const passX = board.x + board.width * 845 / 960
    const passY = board.y + board.height * 300 / 540
    const seen = new Set()
    for (const _ of words) {
      const word = await assertWord(level)
      assert.ok(!seen.has(word), `Repeated before reshuffle in ${level} after ${seen.size} cards: ${word}`)
      seen.add(word)
      await page.touchscreen.tap(passX, passY)
      await page.waitForFunction((previous) => window.gamePrompt !== previous, word)
    }
  }

  for (const selected of categories.slice(1)) {
    const { name } = selected
    const seen = new Set()
    for (const level of difficulties) {
      await page.clock.fastForward(60_000)
      await report.waitFor()
      await page.keyboard.press('ArrowLeft')
      if (level === difficulties[0]) await chooseList(name)
      await difficulty.selectOption(level)
      await start.click()
      await finishCountdown()
      await label('TIME LEFT  60s')

      const words = selected.words[level]
      const firstWord = await prompt()
      assert.ok(words.includes(firstWord), `${firstWord} should be in ${name} / ${level}`)
      await page.keyboard.press('ArrowLeft')
      await page.waitForFunction((previous) => window.gamePrompt !== previous, firstWord)
      const nextWord = await prompt()
      assert.ok(words.includes(nextWord), `${nextWord} should be in ${name} / ${level}`)

      assert.ok(words.length >= 50, `${name} / ${level} needs at least 50 prompts`)
      for (const word of words) {
        const key = word.normalize('NFKC').trim().toLowerCase()
        assert.ok(key && !seen.has(key), `Empty or duplicate prompt in ${name}: ${word}`)
        seen.add(key)
      }
    }
  }

  await page.reload()
  await start.click()
  await finishCountdown()
  await label('Score  0     •     Best  2')
  await page.addInitScript(() => {
    window.motionPermissionRequests = 0
    DeviceOrientationEvent.requestPermission = async () => {
      assertActivation()
      window.motionPermissionRequests++
      return window.motionPermission
    }
    function assertActivation() {
      if (!navigator.userActivation.isActive) throw new DOMException('User gesture required', 'NotAllowedError')
    }
    window.motionPermission = 'denied'
  })
  const motionRequests = () => page.evaluate(() => window.motionPermissionRequests)
  const tilt = (beta, gamma = 0) => page.evaluate(([beta, gamma]) => {
    window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { beta, gamma }))
  }, [beta, gamma])
  const word = () => page.evaluate(() => window.gamePrompt)
  const toggle = page.getByRole('checkbox', { name: 'Tilt controls' })

  await page.reload()
  await openOptions()
  assert.equal(await toggle.isChecked(), true)
  assert.equal(await motionRequests(), 0)
  await done.tap()
  await start.tap()
  await finishCountdown()
  await openOptions()
  await page.locator('#tilt-status').filter({ hasText: 'Tilt is unavailable' }).waitFor()
  assert.equal(await motionRequests(), 1)
  assert.equal(await toggle.isDisabled(), true)
  await done.tap()
  await label('Score  0     •     Best  2')
  const deniedWord = await word()
  await tilt(90)
  await tilt(140)
  assert.equal(await word(), deniedWord)
  await tapLandscape(115, 300)
  await label('Score  1     •     Best  2')

  await page.reload()
  await page.evaluate(() => { window.motionPermission = 'granted' })
  await start.tap()
  await label('GET READY')
  assert.equal(await motionRequests(), 1)
  await finishCountdown()
  await label('Score  0     •     Best  2')
  const beforeFallbackTap = await word()
  await tapLandscape(845, 300)
  const firstWord = await word()
  assert.notEqual(firstWord, beforeFallbackTap)

  await tools.tap()
  const quickTilt = drawer.getByRole('checkbox', { name: 'Tilt', exact: true })
  assert.equal(await quickTilt.isDisabled(), true)
  await openOptions()
  assert.equal(await toggle.isDisabled(), true)
  await tilt(90)
  assert.equal(await toggle.isEnabled(), true)
  assert.equal(await toggle.isChecked(), true)
  await done.tap()
  await tools.tap()
  await quickTilt.uncheck()
  await quickTilt.check()
  await openOptions()
  assert.equal(await toggle.isChecked(), true)
  await done.tap()
  await tapLandscape(115, 300)
  assert.equal(await word(), firstWord)
  // Closing Options resets gesture history, so take a fresh upright reading.
  await tilt(90)
  // Freeze wall time so browser scheduling cannot introduce sensor gaps.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000))
  for (const beta of [90, 100, 110, 120, 140]) {
    await page.clock.runFor(35)
    await tilt(beta)
  }
  await page.clock.resume()
  await label('Score  1     •     Best  2')
  const secondWord = await word()
  assert.notEqual(secondWord, firstWord)
  await tilt(140)
  await tilt(40)
  assert.equal(await word(), secondWord)
  await tilt(0, 90)
  await tilt(0, 40)
  assert.equal(await word(), secondWord)
  await page.clock.fastForward(310)
  await tilt(0, 90)
  await page.clock.fastForward(130)
  await tilt(0, 90)
  await tilt(0, 40)
  assert.notEqual(await word(), secondWord)
  const beforeHiddenTap = await word()
  await tapLandscape(115, 300)
  assert.equal(await word(), beforeHiddenTap)
  await tilt(null)
  await tools.tap()
  assert.equal(await quickTilt.isDisabled(), true)
  await drawer.getByRole('button', { name: 'Close round tools' }).tap()
  await tapLandscape(845, 300)
  assert.notEqual(await word(), beforeHiddenTap)
  const motion = (y, z) => page.evaluate(([y, z]) => {
    window.dispatchEvent(new DeviceMotionEvent('devicemotion', {
      accelerationIncludingGravity: { x: 0, y, z },
    }))
  }, [y, z])
  const beforeMotion = await word()
  await page.clock.fastForward(310)
  await motion(9.8, 0)
  await page.clock.runFor(140)
  await motion(5.6, 8)
  assert.notEqual(await word(), beforeMotion)
  await openOptions()
  await toggle.uncheck()
  await done.tap()
  await tapLandscape(115, 300)
  await label('Score  2     •     Best  2')
  await tools.tap()
  const quickMusic = drawer.getByRole('checkbox', { name: 'Mute music', exact: true })
  const quickEffects = drawer.getByRole('checkbox', { name: 'Mute sound effects', exact: true })
  const optionsDialog = page.getByRole('dialog', { name: 'Options', exact: true })
  const muteMusic = optionsDialog.getByRole('checkbox', { name: 'Mute music', exact: true })
  const muteEffects = optionsDialog.getByRole('checkbox', { name: 'Mute sound effects', exact: true })
  await quickEffects.check()
  await openOptions()
  assert.equal(await muteEffects.isChecked(), true)
  assert.equal(await muteMusic.isChecked(), false)
  await muteMusic.check()
  await done.tap()
  await tools.tap()
  assert.equal(await quickMusic.isChecked(), true)
  await drawer.getByRole('button', { name: 'Close round tools' }).tap()
  const soundsBeforeMute = await sounds()
  await page.clock.fastForward(60_000)
  await report.waitFor()
  assert.deepEqual(await sounds(), soundsBeforeMute)

  await page.evaluate(() => {
    localStorage.removeItem('boncesense.music-muted')
    localStorage.removeItem('boncesense.effects-muted')
    localStorage.setItem('boncesense.sound-muted', 'true')
  })
  await page.reload()
  await openOptions()
  assert.equal(await muteMusic.isChecked(), true)
  assert.equal(await muteEffects.isChecked(), true)
  await done.tap()

  for (const [musicMuted, effectsMuted] of [[true, true], [false, true], [true, false], [false, false]]) {
    await openOptions()
    await muteMusic.setChecked(musicMuted)
    await muteEffects.setChecked(effectsMuted)
    await done.tap()
    await page.reload()
    await start.waitFor()
    await openOptions()
    assert.equal(await muteMusic.isChecked(), musicMuted)
    assert.equal(await muteEffects.isChecked(), effectsMuted)
    await page.waitForFunction((muted) => Boolean(window.menuPlaying) === !muted, musicMuted)
    await done.tap()
    assert.equal(await page.evaluate(() => window.clicks > 0), !effectsMuted)

    await start.tap()
    await finishCountdown()
    await label('TIME LEFT  60s')
    await page.waitForFunction(() => !window.menuPlaying)
    const countdownSounds = (await sounds()).length
    assert.equal(countdownSounds > 0, !effectsMuted)
    await page.keyboard.press('ArrowRight')
    const scoringSounds = (await sounds()).length
    assert.equal(scoringSounds > countdownSounds, !effectsMuted)
    await page.clock.fastForward(61_000)
    await report.waitFor()
    assert.equal((await sounds()).length > scoringSounds, !effectsMuted)
    assert.equal(await page.evaluate(() => Boolean(window.menuPlaying)), false)
    await changeList.tap()
    await start.waitFor()
  }

  await page.reload()
  await page.setViewportSize({ width: 390, height: 844 })
  await difficulty.selectOption('Hard')
  await openOptions()
  const roundLength = page.getByLabel('Round length')
  assert.equal(await roundLength.inputValue(), '60')
  await roundLength.selectOption('30')
  await landscape.check()
  await done.tap()
  await chooseList('British History')
  await openOptions()
  assert.equal(await roundLength.inputValue(), '30')
  assert.equal(await landscape.isChecked(), true)
  await done.tap()
  await page.clock.fastForward(31_000)
  assert.equal(await prompt(), '')
  assert.equal(await category.textContent(), 'British History')
  assert.equal(await difficulty.inputValue(), 'Hard')

  await start.tap()
  await finishCountdown()
  await label('TIME LEFT  30s')
  await page.waitForSelector('#game canvas[width="540"][height="960"]')
  const history = categories.find(({ name }) => name === 'British History')
  assert.ok(history.words.Hard.includes(await word()))
  await page.setViewportSize({ width: 960, height: 540 })
  await page.waitForSelector('#game canvas[width="960"][height="540"]')
  await page.clock.fastForward(31_000)
  await report.waitFor()
  await page.keyboard.press('ArrowRight')
  await finishCountdown()
  await label('TIME LEFT  30s')
  assert.ok(history.words.Hard.includes(await word()))

  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForSelector('#game canvas[width="540"][height="960"]')
  await openOptions()
  await landscape.uncheck()
  await done.tap()
  await page.waitForSelector('#game canvas[height="1050"]')
  assert.ok(history.words.Hard.includes(await word()))
  const exitRound = drawer.getByRole('button', { name: 'Exit round' })
  const confirmation = page.getByRole('dialog', { name: 'Exit round?' })
  const keepPlaying = confirmation.getByRole('button', { name: 'Keep playing' })
  const confirmExit = confirmation.getByRole('button', { name: 'Exit round' })
  const fitsViewport = async (locator) => {
    const element = await locator.elementHandle()
    await page.waitForFunction((element) => {
      const { x, y, right, bottom, width, height } = element.getBoundingClientRect()
      return width > 0 && height > 0 && x >= -1 && y >= -1 &&
        right <= innerWidth + 1 && bottom <= innerHeight + 1
    }, element)
    await element.dispose()
  }

  for (const viewport of [{ width: 320, height: 568 }, { width: 568, height: 240 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(viewport)
    assert.equal(await exitRound.isVisible(), false)
    await fitsViewport(tools)
    const gear = await tools.boundingBox()
    assert.ok(gear.x + gear.width / 2 < viewport.width / 2)
    await tools.tap()
    await fitsViewport(quickTilt)
    await fitsViewport(quickMusic)
    await fitsViewport(quickEffects)
    await fitsViewport(quickLandscape)
    await fitsViewport(exitRound)
    await drawer.getByRole('button', { name: 'Close round tools' }).tap()
    await fitsViewport(canvas)
  }

  await page.setViewportSize({ width: 568, height: 240 })
  const lastWord = await word()
  await tools.tap()
  await exitRound.tap()
  assert.equal(await keepPlaying.evaluate((button) => button === document.activeElement), true)
  // Resizing and operating Options may already have used part of a second or more.
  const pausedSeconds = await timeLeft()
  const soundsAtPrompt = await sounds()
  await page.keyboard.press('ArrowRight')
  await page.clock.fastForward(35_000)
  assert.equal(await word(), lastWord)
  assert.deepEqual(await sounds(), soundsAtPrompt)
  assert.equal(await best(), '2')
  await page.keyboard.press('Escape')
  await confirmation.waitFor({ state: 'hidden' })
  assert.equal(await tools.evaluate((button) => button === document.activeElement), true)
  await page.clock.runFor(100)
  assert.ok([pausedSeconds, pausedSeconds - 1].includes(await timeLeft()))
  await page.keyboard.press('ArrowRight')
  await label('Score  1     •     Best  2')
  const activeBoard = await canvas.boundingBox()
  for (let score = 2; score <= 3; score++) {
    await canvas.tap({ position: { x: activeBoard.width * 115 / 960, y: activeBoard.height * 300 / 540 } })
    await label('Score  ' + score + '     •     Best  2')
  }
  const abandonedWord = await word()
  await tools.tap()
  await exitRound.tap()
  await confirmExit.tap()
  await start.waitFor()
  assert.equal(await category.textContent(), 'British History')
  assert.equal(await difficulty.inputValue(), 'Hard')
  assert.equal(await best(), '2')
  assert.equal(await category.evaluate((select) => select === document.activeElement), true)

  const formBox = () => page.locator('#setup form').boundingBox()
  const beforeScroll = await formBox()
  await page.mouse.move(280, 130)
  await page.mouse.wheel(0, 600)
  await page.clock.runFor(100)
  assert.deepEqual(await formBox(), beforeScroll)
  assert.equal(await page.evaluate(() => window.scrollY), 0)
  const setupScroll = () => page.locator('#setup').evaluate((element) => element.scrollTop)
  await openOptions()
  const settings = page.getByRole('dialog', { name: 'Options', exact: true })
  await fitsViewport(settings)
  await settings.locator('.options-content').evaluate((dialog) => {
    if (dialog.scrollWidth > dialog.clientWidth || dialog.scrollHeight <= dialog.clientHeight) {
      throw new Error('Short Options layout should scroll vertically only')
    }
  })
  const backgroundOffset = await setupScroll()
  await page.mouse.move(2, 220)
  await page.mouse.wheel(0, 600)
  assert.equal(await setupScroll(), backgroundOffset)
  await done.focus()
  await fitsViewport(done)
  await page.setViewportSize({ width: 320, height: 568 })
  await fitsViewport(settings)
  await fitsViewport(done)
  const portraitOffset = await setupScroll()
  await page.mouse.move(2, 500)
  await page.mouse.wheel(0, 600)
  assert.equal(await setupScroll(), portraitOffset)
  await page.keyboard.press('Enter')
  await settings.waitFor({ state: 'hidden' })
  await fitsViewport(start)
  await start.tap()
  await finishCountdown()
  await label('TIME LEFT  30s')
  await label('Score  0     •     Best  2')
  assert.ok(history.words.Hard.includes(await word()))
  assert.notEqual(await word(), abandonedWord)
  const portraitBoard = await canvas.boundingBox()
  const beforePortraitPass = await word()
  await canvas.tap({ position: { x: portraitBoard.width / 2, y: portraitBoard.height * 295 / 1050 } })
  await page.waitForFunction((previous) => window.gamePrompt !== previous, beforePortraitPass)
  await label('Score  0     •     Best  2')
  await canvas.tap({ position: { x: portraitBoard.width / 2, y: portraitBoard.height * 943 / 1050 } })
  await label('Score  1     •     Best  2')


  await page.clock.fastForward(31_000)
  await report.waitFor()
  await changeList.waitFor()
  await playAgain.waitFor()
  assert.equal(await exitRound.isVisible(), false)
  for (const viewport of [{ width: 320, height: 568 }, { width: 568, height: 240 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(viewport)
    await fitsViewport(report)
    await fitsViewport(options)
  }
  assert.deepEqual(errors, [])
})

test('loading detects tilt automatically and respects a saved opt-out', async t => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  t.after(() => server.httpServer.close())
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
  await page.addInitScript(() => {
    // Headless browsers can report null readings after the simulated sensor starts.
    for (const type of ['deviceorientation', 'devicemotion']) {
      window.addEventListener(type, event => {
        if (event.isTrusted) event.stopImmediatePropagation()
      }, true)
    }
    const readings = setInterval(() => {
      if (!document.querySelector('#loading')) return
      window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { beta: 90, gamma: 0 }))
    }, 50)
    document.addEventListener('click', () => clearInterval(readings), { once: true })
  })
  await page.goto(server.resolvedUrls.local[0])
  await page.locator('#loading').waitFor({ state: 'detached' })
  const options = page.getByRole('button', { name: 'Options', exact: true })
  const tilt = page.getByRole('checkbox', { name: 'Tilt controls' })
  await options.click()
  assert.equal(await tilt.isEnabled(), true, await page.locator('#tilt-status').innerText())
  assert.equal(await tilt.isChecked(), true)
  await tilt.uncheck()
  await page.reload()
  await page.locator('#loading').waitFor({ state: 'detached' })
  // A saved opt-out skips the startup wait. Supply a reading even on a fast reload.
  await page.evaluate(() => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { beta: 90, gamma: 0 })))
  await options.click()
  assert.equal(await tilt.isEnabled(), true, await page.locator('#tilt-status').innerText())
  assert.equal(await tilt.isChecked(), false)
})

test('a stalled soundcheck and unavailable music still allow the first round', async t => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  t.after(() => server.httpServer.close())
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
  await page.clock.install()
  await page.route('**/*.ogg', route => route.abort())
  await page.route('**/*.wav', route => {
    if (!route.request().url().includes('Croak')) return route.abort()
    // Leave croak requests pending until the game's timeout aborts them.
  })
  // The soundcheck must be fully styled even before Phaser downloads.
  await page.route(/\.woff2?$/, route => route.abort())
  const script = Promise.withResolvers()
  await page.route('**/*.js', async route => {
    await script.promise
    await route.continue()
  })
  const pending = page.waitForRequest(/Croak.*wav$/)
  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'commit' })
  const meter = page.getByRole('progressbar', { name: 'Loading game' })
  await meter.waitFor()
  assert.equal(await meter.evaluate(el => el.position), -1)
  const title = page.getByRole('img', { name: 'Soundcheck!' })
  await title.evaluate(el => el.decode())
  assert.ok(await title.evaluate(el => el.naturalWidth > 0))
  assert.ok(await page.locator('#loading span').evaluate(el => getComputedStyle(el).fontFamily.includes('system-ui')))
  assert.equal(await page.locator('#setup').evaluate(el => el.inert), true)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await page.locator('#loading').evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  script.resolve()
  await pending
  await page.waitForFunction(() => document.querySelector('#loading progress')?.value > 1)
  assert.ok(await meter.evaluate(el => el.position > 0 && el.position < 1))
  await page.clock.fastForward(5100)
  await page.locator('#loading').waitFor({ state: 'detached' })
  await page.getByRole('button', { name: 'Start Game' }).tap()
  const card = page.locator('#game canvas')
  await page.waitForSelector('#game canvas[aria-label="3"]')
  await page.clock.fastForward(3100)
  assert.equal(await card.getAttribute('aria-label'), '2')
  await page.clock.runFor(1100)
  assert.equal(await card.getAttribute('aria-label'), '1')
  await page.clock.runFor(1000)
  await page.locator('#round-tools').waitFor({ state: 'visible', timeout: 5000 })
})

test('browse word lists by touch and keyboard on a phone', async t => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  t.after(() => server.httpServer.close())
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
  await page.goto(server.resolvedUrls.local[0])
  const category = page.getByRole('button', { name: /^Category/ })
  const lists = page.getByRole('dialog', { name: 'Word lists' })
  await page.getByLabel('Difficulty').selectOption('Hard')
  await category.tap()
  const choices = lists.locator('#list-results button')
  assert.equal(await choices.locator('svg path[d]').count(), categories.length)
  assert.ok(await choices.evaluateAll(rows => rows.every(row => row.scrollHeight <= row.clientHeight)))
  assert.equal(await choices.count(), categories.length)
  const topic = lists.getByLabel('Topic')
  const mode = lists.getByLabel('Mode')
  for (const [label, decks] of [
    ['Sing It!', {
      '90s Pop': ['Music', 'Sing the song for your team to guess.'],
      'Indie Hits': ['Music', 'Sing the song for your team to guess.'],
      'Guitar Riffs': ['Music', 'Hum or sing the guitar riff for your team to guess.'],
    }],
    ['Act It!', {
      'Cheeky Mimes': ['Everyday life', 'Act out each prompt silently.'],
      'Silly Actions': ['Everyday life', 'Act out each prompt silently.'],
      Emojis: ['Technology', 'Act out each prompt silently.'],
    }],
  ]) {
    await mode.selectOption({ label })
    assert.equal(await choices.count(), Object.keys(decks).length)
    for (const [deck, [subject, instruction]] of Object.entries(decks)) {
      const choice = lists.getByRole('button', { name: deck, exact: true })
      assert.ok(await choice.isVisible())
      assert.match(await choice.getAttribute('aria-describedby'), /^word-list-detail-/)
      assert.equal(await choice.locator('small').textContent(), `${subject} · ${label}. ${instruction}`)
    }
  }
  await topic.selectOption({ label: 'Technology' })
  assert.equal(await choices.count(), 1)
  assert.ok(await lists.getByRole('button', { name: 'Emojis', exact: true }).isVisible())
  await mode.selectOption({ label: 'Sing It!' })
  assert.equal(await lists.getByRole('status').textContent(), 'No matching lists')
  await lists.getByText('Clear filters').tap()
  assert.equal(await topic.inputValue(), '')
  assert.equal(await mode.inputValue(), '')
  assert.equal(await choices.count(), categories.length)
  await topic.selectOption({ label: 'Geography' })
  assert.ok(await lists.getByRole('button', { name: 'British Geography', exact: true }).isVisible())
  await topic.selectOption({ label: 'Science & ideas' })
  assert.equal(await choices.count(), 2)
  assert.ok(await lists.getByRole('button', { name: 'Maths', exact: true }).isVisible())
  assert.ok(await lists.getByRole('button', { name: 'Famous Thinkers', exact: true }).isVisible())
  await topic.selectOption({ label: 'Art' })
  assert.equal(await choices.count(), 2)
  assert.ok(await lists.getByRole('button', { name: 'Famous Artists', exact: true }).isVisible())
  assert.ok(await lists.getByRole('button', { name: 'Famous Works of Art', exact: true }).isVisible())
  for (const [group, deck] of [
    ['Entertainment', 'British TV & Film Characters'],
    ['Books', 'Books & Book Characters'],
    ['Everyday life', 'Jobs & Everyday Life'],
    ['Language', 'British Sayings & Slang'],
    ['Games', 'Board & Playground Games'],
    ['Sport', 'Sports & Games'],
  ]) {
    await topic.selectOption({ label: group })
    assert.ok(await lists.getByRole('button', { name: deck, exact: true }).isVisible())
  }
  await topic.selectOption({ label: 'Music' })
  assert.ok(await lists.getByRole('button', { name: '2010s British Indie Bands', exact: true }).isVisible())
  assert.ok(await lists.getByRole('button', { name: 'Indie Hits', exact: true }).isVisible())
  await mode.selectOption({ label: 'Sing It!' })
  assert.equal(await choices.count(), 3)
  await lists.getByRole('searchbox').fill('riff')
  assert.equal(await choices.count(), 1)
  assert.ok(await lists.getByRole('button', { name: 'Guitar Riffs', exact: true }).isVisible())
  await mode.selectOption({ label: 'Describe It!' })
  await lists.getByRole('searchbox').fill(' ROCK ')
  assert.equal(await choices.count(), 2)
  assert.ok(await lists.getByRole('button', { name: 'Classic Rock Bands', exact: true }).isVisible())
  assert.ok(await lists.getByRole('button', { name: 'Rock Music', exact: true }).isVisible())
  await lists.getByRole('searchbox').fill('Animals')
  assert.equal(await choices.count(), 0)
  await lists.getByText('Clear filters').tap()
  assert.equal(await choices.count(), categories.length)
  await lists.getByText('Cancel').tap()
  assert.equal(await category.textContent(), 'Animals')
  await category.press('Enter')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.type('history')
  assert.equal(await choices.count(), 1)
  await page.keyboard.press('Tab') // Topic
  await page.keyboard.press('Tab') // Mode
  await page.keyboard.press('Tab') // Clear filters
  await page.keyboard.press('Tab') // British History
  await page.keyboard.press('Enter')
  assert.equal(await category.textContent(), 'British History')
  assert.equal(await page.getByLabel('Difficulty').inputValue(), 'Hard')
  await category.tap()
  assert.equal(await choices.count(), categories.length)
  assert.equal(await lists.getByRole('button', { name: 'British History' }).getAttribute('aria-current'), 'true')
  await page.keyboard.press('Escape')
  assert.equal(await category.textContent(), 'British History')

  for (const viewport of [{ width: 320, height: 568 }, { width: 568, height: 240 }]) {
    await page.setViewportSize(viewport)
    await category.tap()
    assert.ok(await lists.locator('.list-filters').evaluate(filters => filters.scrollWidth <= filters.clientWidth))
    assert.ok(await lists.locator('#list-results').evaluate(results => results.clientHeight > 0))
    await mode.selectOption({ label: 'Sing It!' })
    assert.equal(await choices.count(), 3)
    await lists.getByText('Cancel').tap()
  }
})

test('read the gesture guide in both phone orientations', async t => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  t.after(() => server.httpServer.close())
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
  await page.goto(server.resolvedUrls.local[0])
  const open = page.getByRole('button', { name: 'How to Play' })
  const guide = page.getByRole('dialog', { name: 'How to Play' })
  await open.tap()
  assert.deepEqual(await guide.locator('figcaption').allTextContents(), [
    'Nod forward to accept.', 'Throw back to pass.', 'Look to your friends for clues.',
    'If you get annoyed, tilt back to pass.',
  ])
  assert.equal(await guide.locator('.gesture-head').evaluateAll(heads =>
    heads.filter(head => head.getAnimations().length).length), 4)
  for (const viewport of [{ width: 320, height: 568 }, { width: 568, height: 320 }]) {
    await page.setViewportSize(viewport)
    await guide.locator('figure').last().scrollIntoViewIfNeeded()
    assert.ok(await guide.evaluate(el => el.scrollWidth <= el.clientWidth))
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await guide.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  await guide.getByRole('button', { name: 'Close' }).tap()
  assert.equal(await guide.isVisible(), false)
})
