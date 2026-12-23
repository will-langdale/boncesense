const preferenceKey = 'boncesense.keep-screen-awake'

export function setupScreenWakeLock() {
  const toggle = document.querySelector<HTMLInputElement>('#keep-screen-awake')!
  const status = document.querySelector<HTMLElement>('#wake-lock-status')!
  const wakeLock = navigator.wakeLock
  let lock: WakeLockSentinel | undefined
  let requesting = false

  try {
    toggle.checked = localStorage.getItem(preferenceKey) !== 'false'
  } catch {
    // The setting remains usable for this visit.
  }

  const shouldHoldLock = () => toggle.checked && document.visibilityState === 'visible'

  async function updateLock() {
    if (!shouldHoldLock()) {
      if (lock && !lock.released) await lock.release()
      return
    }
    if (!wakeLock || requesting || (lock && !lock.released)) return

    requesting = true
    try {
      lock = await wakeLock.request('screen')
      if (!shouldHoldLock()) await lock.release()
    } catch {
      // The browser or operating system may deny the request.
    } finally {
      requesting = false
    }
  }

  function updateStatus() {
    status.hidden = !toggle.checked || Boolean(wakeLock)
    status.textContent = 'Screen wake lock is unavailable in this browser or connection.'
  }

  toggle.addEventListener('change', () => {
    try {
      localStorage.setItem(preferenceKey, String(toggle.checked))
    } catch {
      // The setting remains usable for this visit.
    }
    updateStatus()
    void updateLock()
  })
  document.addEventListener('visibilitychange', updateLock)
  updateStatus()
  void updateLock()
}
