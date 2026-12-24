import { defaultRoundSeconds } from './round'
import { setupScreenWakeLock } from './screen-wake-lock'

const roundLengthKey = 'boncesense.round-length'
const landscapeKey = 'boncesense.landscape'

export function setupPlayOptions(dialog: HTMLDialogElement) {
  setupScreenWakeLock()
  const length = document.querySelector<HTMLSelectElement>('#round-length')!
  const landscape = document.querySelector<HTMLInputElement>('#landscape-enabled')!
  const reset = document.querySelector<HTMLButtonElement>('#reset-high-score')!
  const resetStatus = document.querySelector<HTMLElement>('#reset-score-status')!

  try {
    const savedLength = localStorage.getItem(roundLengthKey)
    if (savedLength && [...length.options].some(({ value }) => value === savedLength)) length.value = savedLength
    landscape.checked = localStorage.getItem(landscapeKey) !== 'false'
  } catch {
    // Settings remain usable for this visit.
  }

  length.addEventListener('change', () => {
    try {
      localStorage.setItem(roundLengthKey, length.value)
    } catch {
      // Settings remain usable for this visit.
    }
  })
  landscape.addEventListener('change', () => {
    try {
      localStorage.setItem(landscapeKey, String(landscape.checked))
    } catch {
      // Settings remain usable for this visit.
    }
  })
  for (const id of ['#open-options', '#round-options', '#results-options']) {
    document.querySelector(id)!.addEventListener('click', () => {
      reset.hidden = id !== '#open-options'
      document.querySelector<HTMLButtonElement>('#open-calibration')!.hidden = id === '#round-options'
      resetStatus.hidden = true
      dialog.showModal()
    })
  }

  return {
    landscape,
    get durationSeconds() { return Number(length.value) || defaultRoundSeconds },
  }
}
