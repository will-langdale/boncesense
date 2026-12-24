import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export type Row = Record<string, string | number>
export const round = (x: number) => Math.round(x * 100) / 100

export function quantile(values: number[], p: number) {
  const sorted = [...values].sort((a, b) => a - b)
  const i = (sorted.length - 1) * p
  const lo = Math.floor(i)
  return sorted[lo] + (sorted[Math.ceil(i)] - sorted[lo]) * (i - lo)
}

export function variance(values: number[]) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  return values.reduce((sum, x) => sum + (x - mean) ** 2, 0) / (values.length - 1)
}

// Tables contain only numeric measurements and controlled identifiers.
const file = (name: string) => join(import.meta.dir, '../data', name + '.csv')

export function read(name: string) {
  if (!existsSync(file(name))) return []
  const [header, ...lines] = readFileSync(file(name), 'utf8').trimEnd().split(/\r?\n/)
  const keys = header.split(',')
  return lines.map(line => {
    const cells = line.split(',')
    if (cells.length !== keys.length) throw Error('Malformed row in ' + name)
    return Object.fromEntries(keys.map((key, i) => [key, cells[i]])) as Record<string, string>
  })
}

export function save(tables: Record<string, Row[]>) {
  const writes = []
  for (const [name, rows] of Object.entries(tables)) {
    if (!rows.length) continue
    const header = Object.keys(rows[0]).join(',')
    const lines = [header]
    for (const row of [...read(name), ...rows]) {
      if (Object.keys(row).join(',') !== header) throw Error('Schema mismatch in ' + name)
      const cells = Object.values(row)
      if (cells.some(x => /[,\r\n"]/.test(String(x)) || typeof x === 'number' && !Number.isFinite(x))) {
        throw Error('Invalid cell in ' + name)
      }
      lines.push(cells.join(','))
    }
    writes.push({ name, text: lines.join('\n') + '\n' })
  }
  for (const { name, text } of writes) writeFileSync(file(name), text)
}
