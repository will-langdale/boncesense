import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chromium, webkit, devices } from 'playwright'
import { preview } from 'vite'

test('wake lock recovers on tap and after revocation, and respects opt-out', async t => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  t.after(() => server.httpServer.close())
  const mobile = process.env.WAKE_LOCK_BROWSER === 'webkit'
  const browser = mobile ? await webkit.launch()
    : await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
  t.after(() => browser.close())
  const page = await browser.newPage(mobile ? devices['iPhone 13'] : {})
  page.setDefaultTimeout(5000)
  await page.addInitScript(() => {
    window.requests = 0
    Object.defineProperty(navigator, 'wakeLock', { value: {
      async request(type) {
        window.requests++
        if (type !== 'screen' || !window.allowed) throw new DOMException('Denied', 'NotAllowedError')
        const sentinel = new EventTarget()
        sentinel.released = false
        sentinel.release = async () => {
          sentinel.released = true
          sentinel.dispatchEvent(new Event('release'))
        }
        return window.currentLock = sentinel
      },
    } })
    document.addEventListener('click', () => { window.allowed = true }, true)
  })
  await page.goto(server.resolvedUrls.local[0])
  const status = page.locator('#wake-lock-status')
  await page.waitForFunction(() => !document.querySelector('#wake-lock-status')?.hidden && window.requests)
  const before = await page.evaluate(() => window.requests)
  const options = page.locator('#open-options')
  if (mobile) await options.tap()
  else await options.click()
  assert.equal(await status.evaluate(el => el.hidden), true)
  await page.evaluate(() => window.currentLock.release())
  assert.equal(await page.evaluate(() => window.requests), before + 2)
  await page.evaluate(() => window.currentLock.release())
  assert.equal(await status.evaluate(el => el.hidden), false)
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
  assert.equal(await page.evaluate(() => window.currentLock.released), false)
  await page.locator('#keep-screen-awake').evaluate(el => el.click())
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  assert.equal(await page.evaluate(() => window.currentLock.released), true)
  assert.equal(await page.evaluate(() => window.requests), before + 3)
})
