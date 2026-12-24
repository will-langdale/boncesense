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
  const quick = document.querySelector<HTMLInputElement>('#quick-tilt')!
  const calibration = document.querySelector<HTMLButtonElement>('#open-calibration')!
  const allow = document.querySelector<HTMLButtonElement>('#motion-access')!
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

  const supported = Boolean(orientation || motion) && window.isSecureContext
  const canRead = () => supported && permission === 'granted'

  function updateStatus() {
    toggle.disabled = quick.disabled = !canRead() || !hasReadings
    calibration.disabled = toggle.disabled || !toggle.checked
    calibration.textContent = calibration.disabled ? 'Enable Tilt to calibrate' : 'Calibration'
    allow.hidden = !supported || !permissionSource?.requestPermission || permission === 'granted'
    allow.disabled = Boolean(pending)
    if (!supported || permission === 'denied') {
      status.textContent = 'Motion access is unavailable. Use the buttons or arrow keys.'
    } else if (permission === 'prompt') {
      status.textContent = 'Allow motion access to check whether Tilt is available.'
    } else if (hasReadings) {
      status.textContent = 'Motion readings are available.'
    } else if (location.protocol === 'file:') {
      status.textContent = 'Waiting for motion readings. If none arrive, open the game on an HTTPS site to test Tilt.'
    } else {
      status.textContent = 'Waiting for motion readings. Move the phone gently to check availability.'
    }
    for (const checkbox of [toggle, quick]) {
      checkbox.closest('label')!.title = toggle.disabled ? status.textContent : ''
    }
  }

  function requestAccess() {
    if (!supported || !permissionSource?.requestPermission || permission === 'granted') return
    if (pending) return pending
    pending = (async () => {
      try {
        permission = await permissionSource.requestPermission!()
      } catch {
        permission = 'denied'
      }
    })()
    updateStatus()
    void pending.then(() => {
      pending = undefined
      updateStatus()
    })
    return pending
  }

  allow.addEventListener('click', requestAccess)
  toggle.addEventListener('change', () => {
    updateStatus()
    try {
      localStorage.setItem(preferenceKey, String(toggle.checked))
    } catch {
      // The setting remains usable for this visit.
    }
  })
  updateStatus()

  return {
    dialog,
    requestSavedAccess: () => toggle.checked && permission === 'prompt' ? requestAccess() : undefined,
    canRead,
    toggle,
    setHasReadings(available: boolean) {
      if (hasReadings === available) return
      hasReadings = available
      updateStatus()
    },
    get active() {
      return toggle.checked && hasReadings && canRead()
    },
  }
}
