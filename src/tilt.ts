import { tiltDefaults, type TiltSettings } from './tilt-defaults'

// Project vertical onto the screen normal in either screen orientation.
export function orientationFacingUp(beta: number, gamma: number) {
  return Math.cos(beta * Math.PI / 180) * Math.cos(gamma * Math.PI / 180)
}

export class TiltGesture {
  private history: { t: number, tilt: number }[] = []
  private armed = false
  private uprightSince?: number
  private cooldownUntil = 0

  constructor(private readonly settings: TiltSettings = tiltDefaults) {}

  reset() {
    this.history.length = 0
    this.armed = false
    this.uprightSince = undefined
  }

  sample(beta: number, gamma: number, now: number): boolean | undefined {
    return this.sampleFacingUp(orientationFacingUp(beta, gamma), now)
  }

  sampleFacingUp(facingUp: number, now: number): boolean | undefined {
    const { restingAngleDeg, acceptAngleDeg, passAngleDeg, neutralAngleDeg, neutralDurationMs, cooldownMs } = this.settings
    // Round sensor projection noise at inclusive angle boundaries.
    const angle = Math.asin(Math.max(-1, Math.min(1, facingUp))) * 180 / Math.PI
    const tilt = Math.round((angle - restingAngleDeg) * 1e6) / 1e6

    // Use contiguous readings from the last 100 ms, including the approach to the trigger.
    const last = this.history.at(-1)
    if (last && (now < last.t || now - last.t > 50)) this.history.length = 0
    while (this.history.length && now - this.history[0].t > 100) this.history.shift()
    this.history.push({ t: now, tilt })

    if (!this.armed) {
      if (this.uprightSince !== undefined && now - this.uprightSince >= neutralDurationMs) {
        // Some devices only report changes, so the next sample may leave upright.
        this.armed = true
      }
      if (Math.abs(tilt) <= neutralAngleDeg) {
        this.uprightSince ??= Math.max(now, this.cooldownUntil)
      } else {
        this.uprightSince = undefined
      }
    }
    if (!this.armed || (tilt > acceptAngleDeg && tilt < passAngleDeg)) return

    const nod = tilt <= acceptAngleDeg
    const first = this.history[0]
    const elapsed = now - first.t
    const minimum = this.settings.minNodSpeedDegPerSec

    // Consume slow crossings too. Moving farther while held must not score.
    this.reset()
    this.cooldownUntil = now + cooldownMs
    if (nod && minimum > 0 && (elapsed < 60 || (first.tilt - tilt) * 1000 < minimum * elapsed)) return
    return nod
  }
}

const preferenceKey = 'boncesense.tilt'

export function setupTiltOptions() {
  const dialog = document.querySelector<HTMLDialogElement>('#options')!
  const toggle = document.querySelector<HTMLInputElement>('#tilt-enabled')!
  const quick = document.querySelector<HTMLInputElement>('#quick-tilt')!
  const calibration = document.querySelector<HTMLButtonElement>('#open-calibration')!
  const status = document.querySelector<HTMLElement>('#tilt-status')!
  const orientation = window.DeviceOrientationEvent as (typeof DeviceOrientationEvent & {
    requestPermission?: () => Promise<string>
  }) | undefined
  const motion = window.DeviceMotionEvent as (typeof DeviceMotionEvent & {
    requestPermission?: () => Promise<string>
  }) | undefined
  const permissionSource = orientation?.requestPermission ? orientation : motion
  const requestPermission = permissionSource?.requestPermission?.bind(permissionSource)
  let permission: 'prompt' | 'requesting' | 'granted' | 'denied' = requestPermission ? 'prompt' : 'granted'
  let hasReadings = false
  let finishDetection: (() => void) | undefined

  try {
    toggle.checked = localStorage.getItem(preferenceKey) !== 'false'
  } catch {
    // The setting remains usable for this visit.
  }

  const supported = Boolean(orientation || motion) && window.isSecureContext
  const canRead = () => supported && (permission === 'granted' || permission === 'prompt')

  function updateStatus() {
    toggle.disabled = quick.disabled = !canRead() || (!hasReadings && permission !== 'prompt')
    calibration.disabled = !canRead() || !hasReadings || !toggle.checked
    calibration.textContent = calibration.disabled ? 'Enable Tilt to calibrate' : 'Calibration'
    if (canRead() && hasReadings) {
      status.textContent = 'Motion readings are available.'
    } else if (supported && permission === 'prompt') {
      status.textContent = toggle.checked
        ? 'Your browser may ask for motion access when you start the game.'
        : 'Tilt is off. Turning it on may ask for motion access.'
    } else if (finishDetection || permission === 'requesting') {
      status.textContent = 'Checking for motion readings…'
    } else {
      status.textContent = 'Tilt is unavailable. Use the buttons or arrow keys. On a phone, check motion permissions and reload to try again.'
    }
    for (const checkbox of [toggle, quick]) {
      checkbox.closest('label')!.title = toggle.disabled ? status.textContent : ''
    }
  }

  async function requestAccess() {
    if (!requestPermission || !supported || !toggle.checked || hasReadings || permission !== 'prompt') return
    permission = 'requesting'
    updateStatus()
    try {
      permission = await requestPermission() === 'granted' ? 'granted' : 'denied'
    } catch {
      permission = 'denied'
    }
    updateStatus()
  }

  toggle.addEventListener('change', () => {
    try {
      localStorage.setItem(preferenceKey, String(toggle.checked))
    } catch {
      // The setting remains usable for this visit.
    }
    updateStatus()
    void requestAccess()
  })
  updateStatus()

  return {
    dialog,
    requestAccess,
    detectDuringLoading() {
      if (!supported || !toggle.checked || hasReadings || permission !== 'granted') return
      return new Promise<void>(resolve => {
        const finish = () => {
          window.clearTimeout(timer)
          finishDetection = undefined
          updateStatus()
          resolve()
        }
        const timer = window.setTimeout(finish, 1200)
        finishDetection = finish
        updateStatus()
      })
    },
    canRead,
    toggle,
    setHasReadings(available: boolean) {
      if (hasReadings === available) return
      hasReadings = available
      if (available && finishDetection) finishDetection()
      else updateStatus()
    },
    get active() {
      return toggle.checked && hasReadings && canRead()
    },
  }
}
