import { chromium, firefox, webkit } from 'playwright'

const name = process.env.PLAYWRIGHT_BROWSER ?? 'chromium'
const browsers = { chromium, firefox, webkit }
if (!Object.hasOwn(browsers, name)) throw new Error(`Unknown Playwright browser: ${name}`)

export function launchBrowser() {
  return browsers[name].launch({
    executablePath: name === 'chromium' ? process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE : undefined,
  })
}
