const neutralThreshold = Math.sin(15 * Math.PI / 180)
const answerThreshold = Math.sin(22 * Math.PI / 180)
const cooldownMs = 300
const uprightMs = 120

// Project vertical onto the screen normal in either screen orientation.
export function orientationFacingUp(beta: number, gamma: number) {
  return Math.cos(beta * Math.PI / 180) * Math.cos(gamma * Math.PI / 180)
}

export class TiltGesture {
  private armed = false
  private uprightSince?: number
  private cooldownUntil = 0

  reset() {
    this.armed = false
    this.uprightSince = undefined
  }

  sample(beta: number, gamma: number, now: number): boolean | undefined {
    return this.sampleFacingUp(orientationFacingUp(beta, gamma), now)
  }

  sampleFacingUp(facingUp: number, now: number): boolean | undefined {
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
  const motion = window.DeviceMotionEvent as (typeof DeviceMotionEvent & {
    requestPermission?: () => Promise<string>
  }) | undefined
  const permissionSource = orientation?.requestPermission ? orientation : motion
  let permission = permissionSource?.requestPermission ? 'prompt' : 'granted'
  let hasReadings = false
  let pending: Promise<void> | undefined

  try {
    toggle.checked = localStorage.getItem(preferenceKey) === 'true'
  } catch {
    // The setting remains usable for this visit.
  }

  function updateStatus() {
    if (!toggle.checked) {
      status.textContent = ''
    } else if ((!orientation && !motion) || !window.isSecureContext || permission === 'denied') {
      status.textContent = 'Motion access is unavailable. Use the buttons or arrow keys.'
    } else if (hasReadings) {
      status.textContent = 'Motion readings are available.'
    } else if (location.protocol === 'file:') {
      status.textContent = 'Waiting for motion readings. If tilt does not respond, open the game on an HTTPS site or use the buttons.'
    } else {
      status.textContent = 'Waiting for motion readings. The buttons stay available while you wait.'
    }
  }

  function requestAccess() {
    if (!toggle.checked || !permissionSource?.requestPermission || permission !== 'prompt') return
    if (pending) return pending
    pending = (async () => {
      try {
        permission = await permissionSource.requestPermission!()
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
    setHasReadings(available: boolean) {
      if (hasReadings === available) return
      hasReadings = available
      updateStatus()
    },
    get active() {
      return toggle.checked && Boolean(orientation || motion) && window.isSecureContext && permission === 'granted'
    },
  }
}
