import { compare, type Result } from './challenge.ts'

const key = 'escape-your-past:v1:'
export type Records = {best: Result, points: number}
const empty = (): Records => ({best:{ticks:0, points:0}, points:0})
const valid = (n: number) => Number.isSafeInteger(n) && n >= 0

function read(): Records {
  try {
    const r: Records = JSON.parse(localStorage.getItem(key+'records') || 'null')
    if (valid(r.best.ticks) && valid(r.best.points) && valid(r.points)) return r
  } catch { /* Browser storage may be disabled. */ }
  return empty()
}

function save(records: Records) {
  try { localStorage.setItem(key+'records', JSON.stringify(records)) } catch { /* Session only */ }
  return records
}

export function updateRecords(current: Records, result: Result) {
  const existing = read()
  const best = [current.best, existing.best, result].reduce((a,b) => compare(a,b) >= 0 ? a : b)
  return save({best, points:Math.max(existing.points, current.points, result.points)})
}
export const loadRecords = read
export const resetRecords = () => save(empty())
export function soundSetting() {
  try { return localStorage.getItem(key+'sound') === 'on' } catch { return false }
}
export function setSound(value: boolean) {
  try { localStorage.setItem(key+'sound', value ? 'on' : 'off') } catch { /* Session only */ }
}
