import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import { chromium } from 'playwright'
import { preview } from 'vite'

test('plays timed rounds with touch, keyboard, and optional tilt', { timeout: 30_000 }, async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  t.after(async () => {
    const closed = once(server.httpServer, 'close')
    server.httpServer.close()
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
    // Phaser draws its labels into separate canvases, so they have no DOM locators.
    const labels = new Map()
    window.gameLabels = labels
    window.gamePrompt = ''
    const fillText = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
      fillText.call(this, text, ...args)
      labels.set(this.canvas, text)
      if (this.font.includes('82px')) window.gamePrompt = text
    }
  })

  const url = server.resolvedUrls.local[0]
  const label = (expected) => page.waitForFunction(
    (text) => Array.from(window.gameLabels.values()).includes(text),
    expected,
  )
  const best = () => page.evaluate(() => localStorage.getItem('boncesense.best'))
  const canvas = page.locator('#game canvas')
  await page.goto(url)
  await label('READY TO PLAY')
  await page.keyboard.press('ArrowRight')
  await label('TIME LEFT  60s')
  await label('Score  0     •     Best  0')

  await page.keyboard.press('ArrowRight')
  await label('Score  1     •     Best  0')
  const wordBeforePass = await page.evaluate(() => window.gamePrompt)
  assert.match(wordBeforePass, /^[A-Z][a-z]+$/)
  await canvas.tap({ position: { x: 274, y: 462 } })
  await page.waitForFunction((word) => window.gamePrompt !== word, wordBeforePass)
  await label('Score  1     •     Best  0')
  await canvas.tap({ position: { x: 686, y: 462 } })
  await label('Score  2     •     Best  0')
  assert.equal(await best(), null)

  await page.clock.fastForward(60_000)
  await label('ROUND COMPLETE  •  0s')
  await label('Final score  2')
  await label('Play again')
  await page.keyboard.press('ArrowLeft')
  await label('Final score  2')
  assert.equal(await best(), '2')

  await canvas.tap({ position: { x: 686, y: 462 } })
  await label('TIME LEFT  60s')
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
  const options = page.getByRole('button', { name: 'Options' })
  const toggle = page.getByRole('checkbox', { name: 'Tilt controls' })
  const done = page.getByRole('button', { name: 'Done' })

  await page.reload()
  await label('READY TO PLAY')
  await options.tap()
  await toggle.check()
  await page.getByRole('status').filter({ hasText: 'Motion access is unavailable' }).waitFor()
  assert.equal(await motionRequests(), 1)
  await done.tap()
  await canvas.tap({ position: { x: 686, y: 462 } })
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
  await label('Tilt down for Got it, up for Pass. Return upright between cards.')
  await page.evaluate(() => { window.motionPermission = 'granted' })
  await canvas.tap({ position: { x: 686, y: 462 } })
  await label('Score  0     •     Best  2')
  assert.equal(await motionRequests(), 1)
  const firstWord = await word()
  await tilt(125)
  assert.equal(await word(), firstWord)
  await tilt(90)
  await tilt(125)
  await label('Score  1     •     Best  2')
  const secondWord = await word()
  assert.notEqual(secondWord, firstWord)
  await tilt(125)
  await tilt(55)
  assert.equal(await word(), secondWord)
  await tilt(0, 90)
  await tilt(0, 55)
  assert.notEqual(await word(), secondWord)
  await page.keyboard.press('ArrowRight')
  await label('Score  2     •     Best  2')
  assert.deepEqual(errors, [])
})
