import { capture, prompts, windowMs } from './capture'
import { gestureArt } from './gestures'
import type { setupTiltOptions } from './tilt'

import type { createBoard } from './board'
import { countdownCues, type setupRoundAudio } from './round-audio'

export function setupCalibration(
  tilt: ReturnType<typeof setupTiltOptions>,
  board: ReturnType<typeof createBoard>,
  audio: ReturnType<typeof setupRoundAudio>,
  setPlaying: (playing: boolean) => void,
  resumeMenu: () => void,
) {
  const listeners = new AbortController()
  const open = document.querySelector<HTMLButtonElement>('#open-calibration')!
  const dialog = document.querySelector<HTMLDialogElement>('#calibration')!
  const card = dialog.querySelector<HTMLElement>('#capture-card')!
  const status = dialog.querySelector<HTMLElement>('#capture-status')!
  const action = dialog.querySelector<HTMLButtonElement>('#capture-action')!
  const testSound = dialog.querySelector<HTMLButtonElement>('#capture-test')!
  const close = dialog.querySelector<HTMLButtonElement>('#capture-close')!
  let session: AbortController | undefined
  let timer: number
  let url: string | undefined

  function stop() {
    if (session) {
      session.abort()
      dialog.classList.remove('recording')
      dialog.removeAttribute('style')
      setPlaying(false)
    }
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
      <p>Phone on your forehead, screen facing your friends. Have a friend read each move aloud. <strong>Feel free to repeat the move at your own pace.</strong> Return upright between moves. The Pass sound means it’s time for the next move.</p>
      <p>After a 3-second countdown, you’ll get 10 moves, 5 seconds each. We record motion, screen orientation and browser details for 50 seconds. Only you can share the file.</p>`
    testSound.hidden = false
    status.textContent = message || audio.moveSoundStatus()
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
    audio.play('applause')
    url = URL.createObjectURL(new Blob([JSON.stringify(report)], { type: 'application/json' }))
    card.innerHTML = `<h2>All done!</h2><p>Save the JSON and send it to the person who asked you to test.</p>`
    status.textContent = `Complete readings — orientation: ${orientation || 'missing'}, rotation rate: ${rotation || 'missing'}, gravity included: ${gravity || 'missing'}.`
    action.hidden = false
    action.textContent = 'Download JSON'
    close.textContent = 'Done'
    action.focus()
  }

  function start() {
    if (session) return
    if (!tilt.active) {
      intro('Motion readings unavailable. Close this panel and enable Tilt in Options.')
      return
    }
    session = new AbortController()
    const { signal } = session
    tilt.dialog.close()
    testSound.hidden = true
    action.hidden = true
    close.textContent = 'Cancel'
    card.replaceChildren()
    status.textContent = ''
    dialog.classList.add('recording')
    dialog.scrollTop = 0
    setPlaying(true)
    close.focus()
    let beat = 0
    const startAt = performance.now() + 3000
    let recording: ReturnType<typeof capture>
    let current = -1
    function tick() {
      if (!dialog.open || signal.aborted) return
      const now = performance.now()
      if (now < startAt) {
        const seconds = Math.ceil((startAt - now) / 1000)
        if (beat !== seconds) {
          beat = seconds
          board.show(String(seconds), 'GET READY', 'Hold your phone upright')
          board.react(seconds === 3 ? 'smug' : seconds === 2 ? 'smile' : 'cheer')
          audio.play(countdownCues[seconds - 1])
        }
        timer = window.setTimeout(tick, Math.min(1000, startAt - now))
        return
      }
      const index = Math.floor((now - startAt) / windowMs)
      if (index > current + 1) {
        intro('Timing interrupted. Please try again.')
        return
      }
      if (index !== current) {
        if (!index) {
          recording = capture(now, signal)
          audio.play('start')
        }
        recording.boundary(index)
        if (index === prompts.length) return finish(recording)
        if (index > 0) audio.play('move')
        current = index
        const [, move, , caption] = prompts[index]
        card.innerHTML = `${gestureArt(move)}<h2>${caption}</h2>`
        dialog.scrollTop = 0
      }
      const left = (index + 1) * windowMs + startAt - now
      const remaining = startAt + prompts.length * windowMs - now
      const seconds = Math.ceil(remaining / 1000)
      const footer = `Move ${index + 1} / ${prompts.length} · ${Math.ceil(left / 1000)}s`
      const total = 'TIME LEFT  ' + seconds + 's'
      audio.syncClock(remaining)
      board.react(seconds <= 3 ? 'panic' : seconds <= 10 ? 'sweat' : 'smug')
      board.show(prompts[index][3], total, footer, seconds <= 10, true)
      const announcement = total + ' · ' + footer
      if (status.textContent !== announcement) status.textContent = announcement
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
  const { signal } = listeners
  testSound.addEventListener('click', async () => {
    await audio.unlock()
    if (session || !dialog.open) return
    status.textContent = audio.moveSoundStatus()
    audio.play('move')
  }, { signal })
  open.addEventListener('click', () => {
    if (!tilt.active) return
    intro()
    dialog.showModal()
  }, { signal })
  dialog.addEventListener('close', () => {
    stop()
    resumeMenu()
  }, { signal })
  document.addEventListener('visibilitychange', () => {
    if (session && document.hidden) intro('Test interrupted. Keep this tab open and try again.')
  }, { signal })

  return {
    align(bounds: DOMRect) {
      // Match the Phaser camera, including its quarter turn on locked phones.
      const sideways = document.body.classList.contains('sideways-round')
      const width = sideways ? bounds.height : bounds.width
      const height = sideways ? bounds.width : bounds.height
      dialog.classList.toggle('tall', height > width)
      Object.assign(dialog.style, {
        left: `${bounds.left + bounds.width / 2}px`, top: `${bounds.top + bounds.height / 2}px`,
        width: `${width}px`, height: `${height}px`,
      })
    },
    destroy() {
      listeners.abort()
      action.onclick = null
      stop()
      dialog.close()
    },
  }
}
