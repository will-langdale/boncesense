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

  function showFailure() {
    status.hidden = !toggle.checked
    status.textContent = wakeLock
      ? 'Screen may sleep. Tap to retry or check your device’s Auto-Lock settings.'
      : 'Screen wake lock is unavailable in this browser or connection.'
  }

  async function updateLock(retryRelease = true) {
    if (!shouldHoldLock()) {
      status.hidden = true
      const previous = lock
      lock = undefined
      if (previous && !previous.released) await previous.release().catch(() => {})
      return
    }
    if (!wakeLock) return showFailure()
    if (requesting || (lock && !lock.released)) return

    requesting = true
    try {
      const acquired = await wakeLock.request('screen')
      if (!shouldHoldLock()) {
        await acquired.release()
        return
      }
      if (acquired.released) return showFailure()
      lock = acquired
      status.hidden = true
      acquired.addEventListener('release', () => {
        if (lock !== acquired) return
        lock = undefined
        if (!shouldHoldLock()) return
        // Limit automatic retries if the OS repeatedly revokes the lock.
        if (retryRelease) void updateLock(false)
        else showFailure()
      }, { once: true })
    } catch {
      if (shouldHoldLock()) showFailure()
    } finally {
      requesting = false
    }
  }

  function refresh() {
    void updateLock()
  }

  toggle.addEventListener('change', () => {
    try {
      localStorage.setItem(preferenceKey, String(toggle.checked))
    } catch {
      // The setting remains usable for this visit.
    }
    refresh()
  })
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('pageshow', refresh)
  window.addEventListener('focus', refresh)
  // Retry denied requests within a user gesture, including taps on Play.
  document.addEventListener('click', refresh, true)
  refresh()
}
