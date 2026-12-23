const neutralThreshold = Math.sin(10 * Math.PI / 180)
const answerThreshold = Math.sin(25 * Math.PI / 180)
const cooldownMs = 300
const uprightMs = 120

export class TiltGesture {
  private armed = false
  private uprightSince?: number
  private cooldownUntil = 0

  reset() {
    this.armed = false
    this.uprightSince = undefined
  }

  sample(beta: number, gamma: number, now: number): boolean | undefined {
    // The projection of vertical onto the screen normal works in either orientation.
    const facingUp = Math.cos(beta * Math.PI / 180) * Math.cos(gamma * Math.PI / 180)
    const tilt = Math.abs(facingUp)

    if (!this.armed) {
      if (this.uprightSince !== undefined && now - this.uprightSince >= uprightMs) {
        // Some devices only report changes, so the next sample may leave upright.
        this.armed = true
      }
      if (tilt <= neutralThreshold) {
        this.uprightSince ??= Math.max(now, this.cooldownUntil)
      } else {
        this.uprightSince = undefined
      }
    }
    if (!this.armed || tilt < answerThreshold) return

    this.reset()
    this.cooldownUntil = now + cooldownMs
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
      status.textContent = 'The buttons stay available until the phone reports motion readings.'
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
    toggle,
    get active() {
      return toggle.checked && Boolean(orientation) && window.isSecureContext && permission === 'granted'
    },
  }
}
