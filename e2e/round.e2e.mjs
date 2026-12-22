import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import { chromium } from 'playwright'
import { preview } from 'vite'

test('plays a timed round, saves the result, and starts a fresh round', { timeout: 30_000 }, async (t) => {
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

  await page.reload()
  await label('Score  0     •     Best  2')
  assert.deepEqual(errors, [])
})
