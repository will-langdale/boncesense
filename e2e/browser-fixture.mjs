import { once } from 'node:events'
import { after, before } from 'node:test'
import { chromium, firefox, webkit } from 'playwright'
import { preview } from 'vite'

export const browserName = process.env.PLAYWRIGHT_BROWSER ?? 'chromium'
const browsers = { chromium, firefox, webkit }
if (!Object.hasOwn(browsers, browserName)) throw new Error(`Unknown Playwright browser: ${browserName}`)

let server
let browser
before(async () => {
  server = await preview({
    base: '/boncesense/codex-game-42/',
    preview: { host: '127.0.0.1', port: 0, open: false },
  })
  browser = await browsers[browserName].launch({
    executablePath: browserName === 'chromium' ? process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE : undefined,
    // Let Web Audio start before tests advance the simulated game clock.
    firefoxUserPrefs: browserName === 'firefox' ? { 'media.autoplay.default': 0 } : undefined,
  })
})
after(async () => {
  try {
    await browser?.close()
  } finally {
    if (server) {
      const closed = once(server.httpServer, 'close')
      server.httpServer.close()
      server.httpServer.closeAllConnections()
      await closed
    }
  }
})

export async function browserPage(t, options) {
  const page = await browser.newPage(options)
  t.after(() => page.close())
  await page.addInitScript(() => {
    const decode = AudioContext.prototype.decodeAudioData
    AudioContext.prototype.decodeAudioData = async function (...args) {
      try {
        return await decode.apply(this, args)
      } catch (error) {
        console.log('Decode error', error.message)
        throw error
      }
    }
  })
  page.on('console', message => {
    if (message.type() === 'log') console.log(message.text().slice(0, 150))
  })
  t.after(async () => {
    if (!page.isClosed()) console.log(await page.evaluate(() => [window.soundDurations, window.effects]))
  })
  page.setDefaultTimeout(5_000)
  return { page, url: server.resolvedUrls.local[0] }
}
