import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { categories, difficulties } from '../src/word-lists.ts'

test('plays all categories and difficulties, including touch, keyboard, and optional tilt', { timeout: 120_000 }, async (t) => {
  const server = await preview({
    base: '/boncesense/',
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
  assert.equal(new URL(url).pathname, '/boncesense/')
  const label = (expected) => page.waitForFunction(
    (text) => Array.from(window.gameLabels.values()).includes(text),
    expected,
  )
  const sounds = () => page.evaluate(() => window.soundDurations)
  const waitForSounds = (count) => page.waitForFunction(
    (expected) => window.soundDurations.length >= expected, count,
  )
  const best = () => page.evaluate(() => localStorage.getItem('boncesense.best'))
  const options = page.getByRole('button', { name: 'Options' })
  const done = page.getByRole('button', { name: 'Done' })
  const landscape = page.getByRole('checkbox', { name: 'Landscape play' })
  const canvas = page.locator('#game canvas')
  const report = page.getByRole('region', { name: 'Round complete' })
  const playAgain = report.getByRole('button', { name: 'Play again' })
  const changeList = report.getByRole('button', { name: 'Change list' })
  const start = page.getByRole('button', { name: 'Start Game' })
  const category = page.getByLabel('Category')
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
    await page.clock.fastForward(3_100)
  }
  const hearCountdown = async (previousSounds) => {
    await label('GET READY')
    assert.equal(await prompt(), '3')
    await waitForSounds(previousSounds + 1)
    await page.keyboard.press('ArrowRight')
    assert.equal(await prompt(), '3')
    await page.clock.fastForward(1_010)
    await label('2')
    await waitForSounds(previousSounds + 2)
    await page.clock.fastForward(1_000)
    await label('1')
    await waitForSounds(previousSounds + 3)
    await page.clock.fastForward(1_000)
    await label('TIME LEFT  60s')
    await waitForSounds(previousSounds + 5)
  }

  await page.goto(url)
  await start.waitFor()
  await page.clock.fastForward(61_000)
  assert.equal(await prompt(), '')
  assert.equal(await category.locator('option:checked').textContent(), 'Animals')
  await options.click()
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
  const enter = page.getByRole('button', { name: 'Fullscreen', exact: true })
  const exit = page.getByRole('button', { name: 'Exit fullscreen' })
  await enter.click()
  await exit.click()
  await enter.click()
  await exit.waitFor()
  await page.evaluate(() => document.exitFullscreen())
  await enter.waitFor()
  await page.evaluate(() => {
    document.documentElement.requestFullscreen = async () => { throw new Error('Denied') }
  })
  await enter.click()
  await page.waitForSelector('#fullscreen[title="Fullscreen request denied"]')

  await options.tap()
  await landscape.check()
  await done.tap()
  await page.waitForSelector('#game canvas[width="540"][height="960"]')
  assert.equal(await page.evaluate(() => matchMedia('(orientation: portrait)').matches), true)
  assert.equal(await page.evaluate(() => document.fullscreenElement), null)
  assert.equal(await prompt(), wordBeforePass)
  await label('Score  1     •     Best  0')
  await page.clock.fastForward(5_000)
  await page.waitForFunction(() => Array.from(window.gameLabels.values()).some(
    (text) => /^TIME LEFT  4[0-5]s$/.test(text),
  ))
  // Clockwise rotation places Pass above Got it, on the left of the portrait viewport.
  await page.waitForFunction(() => {
    const context = document.querySelector('#game canvas').getContext('2d')
    return Array.from(context.getImageData(55, 274, 1, 1).data).join() === '255,118,171,255' &&
      Array.from(context.getImageData(55, 686, 1, 1).data).join() === '152,250,56,255'
  })
  const rotatedBoard = await canvas.boundingBox()
  const header = await page.locator('header').boundingBox()
  assert.ok(rotatedBoard.y >= header.y + header.height, 'Header should clear the sideways board')
  await canvas.tap({ position: { x: rotatedBoard.width * 78 / 540, y: rotatedBoard.height * 274 / 960 } })
  await page.waitForFunction((word) => window.gamePrompt !== word, wordBeforePass)
  await label('Score  1     •     Best  0')
  const secondCorrect = await prompt()
  await canvas.tap({ position: { x: rotatedBoard.width * 78 / 540, y: rotatedBoard.height * 686 / 960 } })
  await label('Score  2     •     Best  0')
  const wordAfterRotate = await prompt()
  await page.setViewportSize({ width: 960, height: 540 })
  await page.waitForSelector('#game canvas[width="960"][height="540"]')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForSelector('#game canvas[width="540"][height="960"]')
  await options.tap()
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
  assert.equal(await report.locator('#report-score').textContent(), 'Score 2')
  assert.deepEqual(await report.locator('#report-correct li').allTextContents(), [firstCorrect, secondCorrect])
  assert.deepEqual(await report.locator('#report-passed li').allTextContents(), [wordBeforePass])
  assert.equal(await best(), '2')
  await waitForSounds(22)
  const [victory, applause, ...finale] = (await sounds()).slice(14)
  assert.ok(victory > 7000 && applause > 6000 && applause < 6500)
  assert.equal(finale.length, 6)
  assert.ok(finale.every(duration => duration > 350))

  await playAgain.tap()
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
  await page.clock.fastForward(7000)
  await report.waitFor()
  assert.equal(await report.locator('#report-score').textContent(), 'Score 0')
  assert.equal(await report.getByText('No correct guesses this round.').isVisible(), true)
  assert.equal(await report.getByText('No passes this round.').isVisible(), true)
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
    await difficulty.selectOption(level)
    await start.click()
    await finishCountdown()
    await label('Score  0     •     Best  2')

    // The canvas stays fixed for the whole deck. Tap the same physical point
    // each time instead of waiting for layout stability on hundreds of cards.
    const board = await canvas.boundingBox()
    const passX = board.x + board.width * 274 / 960
    const passY = board.y + board.height * 462 / 540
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
      await category.selectOption({ label: name })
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
      window.motionPermissionRequests++
      return window.motionPermission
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
  await options.tap()
  await toggle.check()
  await page.getByRole('status').filter({ hasText: 'Motion access is unavailable' }).waitFor()
  assert.equal(await motionRequests(), 1)
  await done.tap()
  await start.tap()
  await finishCountdown()
  await label('Score  0     •     Best  2')
  const deniedWord = await word()
  await tilt(90)
  await tilt(125)
  assert.equal(await word(), deniedWord)
  await canvas.tap({ position: { x: 686, y: 462 } })
  await label('Score  1     •     Best  2')

  await page.reload()
  await options.tap()
  assert.equal(await toggle.isChecked(), true)
  await done.tap()
  await page.evaluate(() => { window.motionPermission = 'granted' })
  await start.tap()
  await label('GET READY')
  assert.equal(await motionRequests(), 1)
  await tilt(125)
  await tilt(90)
  await finishCountdown()
  await label('Score  0     •     Best  2')
  const beforeFallbackTap = await word()
  await canvas.tap({ position: { x: 274, y: 462 } })
  const firstWord = await word()
  assert.notEqual(firstWord, beforeFallbackTap)
  await tilt(125)
  await label('Score  1     •     Best  2')
  const secondWord = await word()
  assert.notEqual(secondWord, firstWord)
  await tilt(125)
  await tilt(55)
  assert.equal(await word(), secondWord)
  await tilt(0, 90)
  await tilt(0, 55)
  assert.equal(await word(), secondWord)
  await page.clock.fastForward(310)
  await tilt(0, 90)
  await page.clock.fastForward(130)
  await tilt(0, 90)
  await tilt(0, 55)
  assert.notEqual(await word(), secondWord)
  const beforeHiddenTap = await word()
  await canvas.tap({ position: { x: 686, y: 462 } })
  assert.equal(await word(), beforeHiddenTap)
  await tilt(null)
  await canvas.tap({ position: { x: 274, y: 462 } })
  assert.notEqual(await word(), beforeHiddenTap)
  await options.tap()
  await toggle.uncheck()
  await done.tap()
  await canvas.tap({ position: { x: 686, y: 462 } })
  await label('Score  2     •     Best  2')
  await options.tap()
  const mute = page.getByRole('checkbox', { name: 'Mute sound effects' })
  await mute.check()
  await done.tap()
  const soundsBeforeMute = await sounds()
  await page.clock.fastForward(60_000)
  await report.waitFor()
  assert.deepEqual(await sounds(), soundsBeforeMute)

  await page.reload()
  await options.tap()
  assert.equal(await mute.isChecked(), true)
  await done.tap()
  await start.tap()
  await finishCountdown()
  await label('TIME LEFT  60s')
  await page.keyboard.press('ArrowRight')
  await page.clock.fastForward(58_000)
  await page.clock.fastForward(2_000)
  await report.waitFor()
  assert.deepEqual(await sounds(), [])
  await options.tap()
  await mute.uncheck()
  await done.tap()
  await playAgain.tap()
  await waitForSounds(1)
  await page.reload()
  await page.setViewportSize({ width: 390, height: 844 })
  await category.selectOption({ label: 'British History' })
  await difficulty.selectOption('Hard')
  await options.tap()
  const roundLength = page.getByLabel('Round length')
  assert.equal(await roundLength.inputValue(), '60')
  await roundLength.selectOption('30')
  await landscape.check()
  await done.tap()
  await options.tap()
  assert.equal(await roundLength.inputValue(), '30')
  assert.equal(await landscape.isChecked(), true)
  await done.tap()
  await page.clock.fastForward(31_000)
  assert.equal(await prompt(), '')
  assert.equal(await category.locator('option:checked').textContent(), 'British History')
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
  await options.tap()
  await landscape.uncheck()
  await done.tap()
  await page.waitForSelector('#game canvas[height="1050"]')
  assert.ok(history.words.Hard.includes(await word()))
  const exitRound = page.getByRole('button', { name: 'Exit round' })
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
    await fitsViewport(exitRound)
    await fitsViewport(canvas)
  }

  await page.setViewportSize({ width: 568, height: 240 })
  const lastWord = await word()
  await exitRound.tap()
  assert.equal(await keepPlaying.evaluate((button) => button === document.activeElement), true)
  // Resizing and operating Options may already have used part of a second or more.
  const timeLeft = () => page.evaluate(() => {
    const timer = [...window.gameLabels.values()].find(text => text.startsWith('TIME LEFT'))
    return Number(timer.match(/(\d+)s/)[1])
  })
  const pausedSeconds = await timeLeft()
  const soundsAtPrompt = await sounds()
  await page.keyboard.press('ArrowRight')
  await page.clock.fastForward(35_000)
  assert.equal(await word(), lastWord)
  assert.deepEqual(await sounds(), soundsAtPrompt)
  assert.equal(await best(), '2')
  await page.keyboard.press('Escape')
  await confirmation.waitFor({ state: 'hidden' })
  assert.equal(await exitRound.evaluate((button) => button === document.activeElement), true)
  await page.clock.runFor(100)
  assert.ok([pausedSeconds, pausedSeconds - 1].includes(await timeLeft()))
  await page.keyboard.press('ArrowRight')
  await label('Score  1     •     Best  2')
  const activeBoard = await canvas.boundingBox()
  for (let score = 2; score <= 3; score++) {
    await canvas.tap({ position: { x: activeBoard.width * 686 / 960, y: activeBoard.height * 462 / 540 } })
    await label('Score  ' + score + '     •     Best  2')
  }
  const abandonedWord = await word()
  await exitRound.tap()
  await confirmExit.tap()
  await start.waitFor()
  assert.equal(await category.locator('option:checked').textContent(), 'British History')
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
  await options.tap()
  const settings = page.getByRole('dialog', { name: 'Options' })
  await toggle.check()
  await page.getByRole('status').filter({ hasText: 'Motion access is unavailable' }).waitFor()
  await fitsViewport(settings)
  await settings.evaluate((dialog) => {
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
  const pending = page.waitForRequest(/Croak.*wav$/)
  await page.goto(server.resolvedUrls.local[0])
  await pending
  assert.equal(await page.locator('#loading').isVisible(), true)
  await page.clock.fastForward(3600)
  await page.getByRole('button', { name: 'Start Game' }).tap()
  await page.clock.fastForward(3100)
  await page.locator('#exit-round').waitFor({ state: 'visible', timeout: 5000 })
})
