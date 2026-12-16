export type Result = {ticks: number, points: number}
export type Challenge = {seed: number, target?: Result, notice?: string}
export const VERSION = 4

export function newSeed() {
  return crypto.getRandomValues(new Uint32Array(1))[0]
}

export function seconds(ticks: number) {
  return (Math.floor(ticks * 100 / 60) / 100).toFixed(2)
}

export function compare(a: Result, b: Result) {
  return a.ticks - b.ticks || a.points - b.points
}

export function parseChallenge(search: string): Challenge {
  const params = new URLSearchParams(search)
  function number(key: string) {
    const values = params.getAll(key)
    return values.length === 1 && /^\d+$/.test(values[0]) && Number.isSafeInteger(+values[0])
      ? +values[0] : NaN
  }
  if (!['v','seed','t','n'].some(key => params.has(key))) return {seed: newSeed()}
  const seed = number('seed')
  if ([1,2,3].includes(number('v')) && seed >= 0 && seed <= 0xffffffff) {
    return {seed,notice:'Classic arena loaded with new rules. Older scores are separate.'}
  }
  if (number('v') !== VERSION || !(seed >= 0 && seed <= 0xffffffff)) {
    return {seed: newSeed(), notice: 'This link is invalid or uses different rules. Try a fresh arena.'}
  }
  if (!params.has('t') && !params.has('n')) return {seed}
  const ticks = number('t'), count = number('n')
  if (ticks >= 600 && count >= 0 && count <= ticks && Number.isSafeInteger(count * 10)) {
    return {seed, target: {ticks, points: count * 10}}
  }
  return {seed, notice: 'Arena loaded. The shared score was invalid.'}
}

export function challengePath(seed: number, result?: Result) {
  const target = result ? '&t=' + result.ticks + '&n=' + result.points / 10 : ''
  return '/games/escape-your-past/?v=' + VERSION + '&seed=' + seed + target
}
