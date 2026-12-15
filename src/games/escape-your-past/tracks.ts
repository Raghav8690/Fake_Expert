export type Point = {x: number, y: number}
export const LOOP = 600
export const CAP = 6
export const STAGE = 600
export const RADIUS = 12
export const STEP = 3
export const centre = () => ({x: STAGE / 2, y: STAGE / 2})

export class Track {
  start = 0
  samples = new Float64Array((LOOP + 1) * 2)

  put(k: number, p: Point) {
    this.samples[2 * k] = p.x
    this.samples[2 * k + 1] = p.y
  }

  at(k: number): Point {
    return {x: this.samples[2 * k], y: this.samples[2 * k + 1]}
  }
}

export function move(p: Point, input: Point): Point {
  const scale = STEP / Math.max(1, Math.hypot(input.x, input.y))
  const clamp = (v: number) => Math.max(RADIUS, Math.min(STAGE - RADIUS, v))
  return {x: clamp(p.x + input.x * scale), y: clamp(p.y + input.y * scale)}
}

// First contact as a fraction of the step. Subtract the second segment
// so the problem becomes a moving point against a stationary circle.
export function contact(a: Point, b: Point, c: Point, d: Point, radius: number) {
  const x = a.x - c.x, y = a.y - c.y
  const vx = b.x - d.x - x, vy = b.y - d.y - y
  const gap = x*x + y*y - radius*radius
  if (gap <= 0) return 0
  const dot = x*vx + y*vy, speed = vx*vx + vy*vy
  if (dot >= 0) return Infinity
  const disc = dot*dot - speed*gap
  if (disc < 0) return Infinity
  const time = (-dot - Math.sqrt(disc)) / speed
  return time <= 1 ? time : Infinity
}

export function interpolate(a: Point, b: Point, f: number) {
  return {x: a.x + (b.x-a.x)*f, y: a.y + (b.y-a.y)*f}
}

export function hits(tracks: Track[], tick: number, a: Point, b: Point, radius: number) {
  const k = tick % LOOP
  for (const track of tracks) {
    if (contact(a, b, track.at(k), track.at(k+1), radius) !== Infinity) return true
  }
  return false
}
