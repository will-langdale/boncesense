import { once } from 'node:events'
import { after, before } from 'node:test'
import { chromium } from 'playwright'
import { preview } from 'vite'

let server
let browser
before(async () => {
  server = await preview({
    base: '/boncesense/codex-game-42/',
    preview: { host: '127.0.0.1', port: 0, open: false },
  })
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE })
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
  page.setDefaultTimeout(5_000)
  return { page, url: server.resolvedUrls.local[0] }
}
