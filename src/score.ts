const key = 'boncesense.best'

export function resetBest(storage: Pick<Storage, 'removeItem'>) {
  storage.removeItem(key)
}

export function recordBest(score: number, storage: Pick<Storage, 'getItem' | 'setItem'>) {
  const previous = Number(storage.getItem(key))
  if (Number.isSafeInteger(previous) && previous >= score) return previous
  storage.setItem(key, String(score))
  return score
}
