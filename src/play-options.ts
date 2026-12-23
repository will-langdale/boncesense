import { defaultRoundSeconds } from './round'

const roundLengthKey = 'boncesense.round-length'
const landscapeKey = 'boncesense.landscape'

export function setupPlayOptions(dialog: HTMLDialogElement) {
  const length = document.querySelector<HTMLSelectElement>('#round-length')!
  const landscape = document.querySelector<HTMLInputElement>('#landscape-enabled')!

  try {
    const savedLength = localStorage.getItem(roundLengthKey)
    if (savedLength && [...length.options].some(({ value }) => value === savedLength)) length.value = savedLength
    landscape.checked = localStorage.getItem(landscapeKey) === 'true'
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
    document.querySelector(id)!.addEventListener('click', () => dialog.showModal())
  }

  return {
    landscape,
    get durationSeconds() { return Number(length.value) || defaultRoundSeconds },
  }
}
