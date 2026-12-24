import { capture, prompts, windowMs } from './capture'
import { gestureArt } from './gestures'
import type { setupTiltOptions } from './tilt'

export function setupCalibration(tilt: ReturnType<typeof setupTiltOptions>) {
  const dialog = document.querySelector<HTMLDialogElement>('#calibration')!
  const card = dialog.querySelector<HTMLElement>('#capture-card')!
  const status = dialog.querySelector<HTMLElement>('#capture-status')!
  const action = dialog.querySelector<HTMLButtonElement>('#capture-action')!
  const close = dialog.querySelector<HTMLButtonElement>('#capture-close')!
  let session: AbortController | undefined
  let timer: number
  let url: string | undefined

  function stop() {
    session?.abort()
    session = undefined
    clearTimeout(timer)
    if (url) URL.revokeObjectURL(url)
    url = undefined
    card.replaceChildren()
  }

  function intro(message = '') {
    stop()
    card.innerHTML = `<h2>Calibration</h2>
      <p>Help Bonce tell a nod from a wobble. This test won’t change your settings or score.</p>
      <p>Phone on your forehead, screen facing your friends. Have a friend read each move aloud. Do it once, then return upright.</p>
      <p>After a 3-second countdown, you’ll get 10 moves, 5 seconds each. We record motion, screen orientation and browser details for 50 seconds. Only you can share the file.</p>`
    status.textContent = message
    action.hidden = false
    action.textContent = 'Start calibration'
    close.textContent = 'Close'
    dialog.scrollTop = 0
  }

  function finish(recording: ReturnType<typeof capture>) {
    stop()
    const report = recording.report()
    const { orientation, rotation, gravity } = report.validReadings
    if (!orientation && !rotation && !gravity) {
      intro('No usable motion readings. Check motion access on your phone and try again.')
      return
    }
    url = URL.createObjectURL(new Blob([JSON.stringify(report)], { type: 'application/json' }))
    card.innerHTML = `<h2>All done!</h2><p>Save the JSON and send it to the person who asked you to test.</p>`
    status.textContent = `Complete readings — orientation: ${orientation || 'missing'}, rotation rate: ${rotation || 'missing'}, gravity included: ${gravity || 'missing'}.`
    action.hidden = false
    action.textContent = 'Download JSON'
    close.textContent = 'Done'
    action.focus()
  }

  async function start() {
    if (session) return
    session = new AbortController()
    const { signal } = session
    action.hidden = true
    close.textContent = 'Cancel'
    await tilt.requestAccess()
    if (signal.aborted || !dialog.open) return
    if (!tilt.canRead()) {
      intro('Motion access unavailable. Use HTTPS on a phone and allow motion in browser settings.')
      return
    }
    status.textContent = ''
    const startAt = performance.now() + 3000
    let recording: ReturnType<typeof capture>
    let current = -1
    function tick() {
      if (!dialog.open || signal.aborted) return
      const now = performance.now()
      if (now < startAt) {
        card.innerHTML = `<h2>Hold upright</h2><p>Phone on your forehead, screen facing your friends.</p>`
        status.textContent = `Get ready… ${Math.ceil((startAt - now) / 1000)}`
        timer = window.setTimeout(tick, Math.min(1000, startAt - now))
        return
      }
      const index = Math.floor((now - startAt) / windowMs)
      if (index > current + 1) {
        intro('Timing interrupted. Please try again.')
        return
      }
      if (index !== current) {
        if (!index) recording = capture(now, signal)
        recording.boundary(index)
        if (index === prompts.length) return finish(recording)
        current = index
        const [, move, , caption] = prompts[index]
        card.innerHTML = `${gestureArt(move)}<h2>${caption}</h2>`
        dialog.scrollTop = 0
      }
      const left = (index + 1) * windowMs + startAt - now
      status.textContent = `Move ${index + 1} / ${prompts.length} · ${Math.ceil(left / 1000)}s`
      timer = window.setTimeout(tick, Math.min(left, 250))
    }
    tick()
  }

  action.onclick = () => {
    if (!url) return void start()
    const link = document.createElement('a')
    link.href = url
    link.download = `boncesense-calibration-${Date.now()}.json`
    link.click()
  }
  document.querySelector('#open-calibration')!.addEventListener('click', () => {
    intro()
    dialog.showModal()
  })
  dialog.addEventListener('close', stop)
  document.addEventListener('visibilitychange', () => {
    if (session && document.hidden) intro('Test interrupted. Keep this tab open and try again.')
  })
}
