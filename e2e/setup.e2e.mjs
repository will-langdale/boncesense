import assert from 'node:assert/strict'
import { test } from 'node:test'
import { wordListCatalogue } from '../src/word-lists.ts'
import { browserPage } from './browser-fixture.mjs'

test('loading detects tilt automatically and respects a saved opt-out', async t => {
  const { page, url } = await browserPage(t, { viewport: { width: 390, height: 844 }, hasTouch: true })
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
  await page.route('**/*.ogg', route => route.abort())
  await page.goto(url)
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
  const { page, url } = await browserPage(t, { viewport: { width: 390, height: 844 }, hasTouch: true })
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
  await page.goto(url, { waitUntil: 'commit' })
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
  await page.clock.fastForward(1100)
  assert.equal(await card.getAttribute('aria-label'), '1')
  await page.clock.fastForward(1050)
  await page.locator('#round-tools').waitFor({ state: 'visible', timeout: 5000 })
})

test('browse word lists and read the gesture guide on a phone', async t => {
  const { page, url } = await browserPage(t, { viewport: { width: 390, height: 844 }, hasTouch: true })
  await page.addInitScript(() => localStorage.setItem('boncesense.tilt', 'false'))
  await page.route('**/*.ogg', route => route.abort())
  await page.goto(url)
  const category = page.getByRole('button', { name: /^Category/ })
  const lists = page.getByRole('dialog', { name: 'Word lists' })
  await page.getByLabel('Difficulty').selectOption('Hard')
  await category.tap()
  const choices = lists.locator('#list-results button')
  assert.equal(await choices.locator('svg path[d]').count(), wordListCatalogue.categories.length)
  assert.ok(await choices.evaluateAll(rows => rows.every(row => row.scrollHeight <= row.clientHeight)))
  assert.equal(await choices.count(), wordListCatalogue.categories.length)
  const topic = lists.getByLabel('Topic')
  const mode = lists.getByLabel('Mode')
  // Guitar Riffs has a custom clue instruction. Emojis mixes the acting mode with a technology topic.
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
  assert.equal(await choices.count(), wordListCatalogue.categories.length)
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
  assert.equal(await choices.count(), wordListCatalogue.categories.length)
  await lists.getByText('Cancel').tap()
  assert.equal(await category.textContent(), 'Animals')
  await category.press('Enter')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  // British History is a plain-text deck with a unique search result for keyboard selection.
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
  assert.equal(await choices.count(), wordListCatalogue.categories.length)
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

  await page.setViewportSize({ width: 390, height: 844 })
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
