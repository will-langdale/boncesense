const neutralThreshold = Math.sin(10 * Math.PI / 180)
const answerThreshold = Math.sin(25 * Math.PI / 180)

export class TiltGesture {
  private armed = false

  reset() {
    this.armed = false
  }

  sample(beta: number | null, gamma: number | null): boolean | undefined {
    if (beta === null || gamma === null) {
      this.reset()
      return
    }

    // The projection of vertical onto the screen normal works in either orientation.
    const facingUp = Math.cos(beta * Math.PI / 180) * Math.cos(gamma * Math.PI / 180)
    if (Math.abs(facingUp) <= neutralThreshold) this.armed = true
    if (!this.armed || Math.abs(facingUp) < answerThreshold) return

    this.reset()
    return facingUp < 0
  }
}

const preferenceKey = 'boncesense.tilt'

export function setupTiltOptions() {
  const dialog = document.querySelector<HTMLDialogElement>('#options')!
  const toggle = document.querySelector<HTMLInputElement>('#tilt-enabled')!
  const status = document.querySelector<HTMLElement>('#tilt-status')!
  const orientation = window.DeviceOrientationEvent as (typeof DeviceOrientationEvent & {
    requestPermission?: () => Promise<string>
  }) | undefined
  let permission = orientation?.requestPermission ? 'prompt' : 'granted'
  let pending: Promise<void> | undefined

  try {
    toggle.checked = localStorage.getItem(preferenceKey) === 'true'
  } catch {
    // The setting remains usable for this visit.
  }

  function updateStatus() {
    if (!toggle.checked) {
      status.textContent = ''
    } else if (!orientation || !window.isSecureContext || permission === 'denied') {
      status.textContent = 'Motion access is unavailable. Use the buttons or arrow keys.'
    } else {
      status.textContent = 'If tilt is unavailable, use the buttons or arrow keys.'
    }
  }

  function requestAccess() {
    if (!toggle.checked || !orientation?.requestPermission || permission !== 'prompt') return
    if (pending) return pending
    pending = (async () => {
      try {
        permission = await orientation.requestPermission!()
      } catch {
        permission = 'denied'
      }
      updateStatus()
    })()
    void pending.then(() => { pending = undefined })
    return pending
  }

  document.querySelector('#open-options')!.addEventListener('click', () => dialog.showModal())
  toggle.addEventListener('change', () => {
    try {
      localStorage.setItem(preferenceKey, String(toggle.checked))
    } catch {
      // The setting remains usable for this visit.
    }
    if (toggle.checked && permission === 'denied') permission = 'prompt'
    requestAccess()
    updateStatus()
  })
  updateStatus()

  return {
    dialog,
    requestAccess,
    get enabled() { return toggle.checked },
    get active() { return toggle.checked && permission === 'granted' && !dialog.open },
  }
}
