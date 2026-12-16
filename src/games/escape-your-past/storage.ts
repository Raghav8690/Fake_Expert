import { compare, VERSION, type Result } from './challenge.ts'

const key = 'escape-your-past:v'+VERSION+':'
export const avatars = [
  ['😎','Cool'], ['🤠','Cowboy'], ['😈','Devil'], ['🤩','Star eyes'],
  ['🐸','Frog'], ['🐱','Cat'], ['🐼','Panda'], ['👽','Alien'],
] as const
export type Profile = {name:string, avatar:string}
export const displayName = (profile:Profile) => profile.name.trim() || 'Player'
export function readProfile(): Profile {
  try {
    const saved = JSON.parse(localStorage.getItem('escape-your-past:profile') || 'null')
    if (typeof saved?.name === 'string' && avatars.some(([icon]) => icon===saved.avatar)) {
      return {name:saved.name.slice(0,16),avatar:saved.avatar}
    }
  } catch { /* Use the default avatar when storage is unavailable. */ }
  return {name:'',avatar:avatars[0][0]}
}
export function saveProfile(profile: Profile) {
  try { localStorage.setItem('escape-your-past:profile', JSON.stringify(profile)) } catch { /* Session only */ }
}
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
  try {
    return (localStorage.getItem(key+'sound') ?? localStorage.getItem('escape-your-past:v3:sound') ?? localStorage.getItem('escape-your-past:v2:sound') ?? localStorage.getItem('escape-your-past:v1:sound')) !== 'off'
  } catch { return true }
}
export function setSound(value: boolean) {
  try { localStorage.setItem(key+'sound', value ? 'on' : 'off') } catch { /* Session only */ }
}
