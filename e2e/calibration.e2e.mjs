import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { browserPage } from './browser-fixture.mjs'
import { roundPage } from './round-page.mjs'

test('calibration advances only by time and exports both sensor streams', async t => {
  const { page, url } = await browserPage(t, { viewport: { width: 375, height: 667 } })
  await page.clock.install()
  await page.addInitScript(() => {
    window.clockStarts = 0
    window.notifications = 0
    window.effects = 0
    window.menuStarts = 0
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      window.menuStarts++
      return play.call(this)
    }
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (Math.abs(this.buffer.duration - .52918) < .001) window.notifications++
      if (this.loop) window.clockStarts++
      else window.effects++
      return start.apply(this, args)
    }
  })
  await page.route(/(cozy_cancel|Frog_Croak|Frog_Jump_02_Medium).*[.]wav$/, route => route.abort())
  await page.route('**/*.ogg', route => route.abort())
  await page.goto(url)
  await page.click('#open-options')
  const open = page.locator('#open-calibration')
  assert.ok(await open.isHidden())
  await page.getByText("Diagnostics", { exact: true }).click()
  assert.equal(await open.textContent(), "Collect calibration data")
  assert.ok(await open.isDisabled())
  await page.evaluate(() => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { beta: 90, gamma: 0 })))
  assert.ok(await open.isEnabled())
  assert.ok(await open.evaluate(button => button.closest("details") === document.querySelector(".options-content").lastElementChild))
  await open.click()
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 2000)))
  await page.click('#capture-action')
  await page.clock.fastForward(3000)
  assert.ok(await page.locator('body.sideways-round').count())
  assert.ok(await page.locator('#game canvas').isVisible())
  assert.equal(await page.textContent('#capture-status'), 'TIME LEFT  50s · Move 1 / 10 · 5s')
  const moves = ['nod', 'pass', 'nod', 'pass', 'clues', 'annoyed', 'clues', 'annoyed', 'pass', 'nod']
  for (const [index, move] of moves.entries()) {
    await page.evaluate(() => {
      dispatchEvent(new DeviceOrientationEvent('deviceorientation', { beta: 90, gamma: 0 }))
      dispatchEvent(new DeviceMotionEvent('devicemotion', {
        rotationRate: { alpha: 1, beta: 2, gamma: 3 },
        accelerationIncludingGravity: { x: 0, y: 9.8, z: 0 },
      }))
    })
    if (index === 2) await page.setViewportSize({ width: 667, height: 375 })
    await page.clock.fastForward(4999)
    assert.equal(await page.textContent('#capture-status'), `TIME LEFT  ${46 - index * 5}s · Move ${index + 1} / 10 · 1s`)
    await page.evaluate(() => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { beta: 140, gamma: 0 })))
    assert.equal(await page.locator('#capture-card .' + move).count(), 1)
    assert.match(await page.textContent('#capture-status'), new RegExp('Move ' + (index + 1) + ' /'))
    if (move === 'clues') {
      assert.ok(await page.locator('#capture-card clipPath').evaluate(clip =>
        document.getElementById(clip.id) === clip &&
        clip.nextElementSibling.getAttribute('clip-path') === `url(#${clip.id})`))
    }
    const before = await page.evaluate(() => [window.effects, window.menuStarts])
    await page.clock.fastForward(1)
    // Pass layers the notification, jump and croak. Only applause plays at the end.
    const effects = index === moves.length - 1 ? 1 : 3
    assert.deepEqual(await page.evaluate(() => [window.effects, window.menuStarts]), [before[0] + effects, before[1]])
  }
  assert.equal(await page.evaluate(() => window.notifications), 9)
  assert.equal(await page.evaluate(() => window.clockStarts), 3)
  assert.equal(await page.locator('body.sideways-round').count(), 0)
  const download = page.waitForEvent('download')
  await page.click('#capture-action')
  const report = JSON.parse(await readFile(await (await download).path(), 'utf8'))
  assert.equal(report.schemaVersion, 1)
  assert.equal(report.repetitionPolicy, 'optional-return-upright')
  assert.deepEqual(report.windows.map(w => w.move), moves)
  assert.deepEqual(report.windows.map(w => w.endMs - w.startMs), moves.map(() => 5000))
  assert.equal(report.samples.filter(s => s.beta === 90 || s.beta === 140).length, 20)
  assert.equal(report.samples.filter(s => s.rotationRate?.beta === 2).length, 10)
  assert.equal(report.samples.filter(s => s.beta === 140).at(-1).t, 49999)
})

test('calibration after Change list returns to setup', async t => {
  const { page, url, start, finishCountdown, label, report, changeList, category, openOptions } =
    await roundPage(t, { reducedMotion: 'reduce', tilt: true })
  await page.goto(url)
  await start.tap()
  await finishCountdown()
  await label('TIME LEFT  60s')
  await page.clock.fastForward(60_000)
  await report.waitFor()
  await changeList.tap()
  await category.waitFor()

  await openOptions()
  await page.getByText('Diagnostics', { exact: true }).click()
  await page.evaluate(() => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { beta: 90, gamma: 0 })))
  await page.getByRole('button', { name: 'Collect calibration data' }).click()
  const calibration = page.getByRole('dialog', { name: 'Collect calibration data' })
  await calibration.getByRole('button', { name: 'Start recording' }).click()
  await calibration.getByRole('button', { name: 'Cancel' }).click()
  await calibration.waitFor({ state: 'hidden' })
  await page.waitForFunction(() => !document.querySelector('#setup').hidden || !document.querySelector('#report').hidden)
  assert.equal(await report.isVisible(), false)
  assert.equal(await category.isVisible(), true)
})
