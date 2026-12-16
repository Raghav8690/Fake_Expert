export type Point = {x: number, y: number}
export const LOOP = 600
export const CAP = 6
export const WIDTH = 600, HEIGHT = 960
export const RADIUS = 16
export const BLOCK = 29
export const STEP = 3
export const centre = () => ({x: WIDTH / 2, y: HEIGHT / 2})

export const ghostSpeed = (count: number) => 100 - Math.max(0, count-1)*4

// Integrate the playback rate over each completed wave in hundredths of a
// sample. Later waves slow existing ghosts without skipping or rewinding them.
function clock(tick: number) {
  const wave = Math.min(CAP, Math.floor(tick / LOOP))
  let time = (tick - wave*LOOP) * ghostSpeed(wave)
  for (let i=0; i<wave; i++) time += LOOP * ghostSpeed(i)
  return time
}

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

  phase(tick: number) {
    const age = Math.floor((clock(tick) - clock(this.start + LOOP)) / 100)
    return ((age % LOOP) + LOOP) % LOOP
  }

  segment(tick: number) {
    const k = this.phase(tick), next = this.phase(tick+1)
    return {k, a:this.at(k), b:this.at(next < k ? LOOP : next)}
  }
}

export function move(p: Point, input: Point, blocks: Point[] = [], inset = 0, speed = STEP): Point {
  const scale = speed / Math.max(1, Math.hypot(input.x, input.y))
  const clamp = (v: number, size: number) => Math.max(inset + RADIUS, Math.min(size - inset - RADIUS, v))
  let x = clamp(p.x + input.x * scale, WIDTH), y = clamp(p.y + input.y * scale, HEIGHT)
  // Resolve one axis at a time so dragging diagonally slides along a wall.
  const edge = BLOCK + RADIUS
  for (const block of blocks) {
    if (Math.abs(p.y-block.y)<edge && Math.abs(x-block.x)<edge) x = block.x + Math.sign(p.x-block.x)*edge
  }
  for (const block of blocks) {
    if (Math.abs(x-block.x)<edge && Math.abs(y-block.y)<edge) y = block.y + Math.sign(p.y-block.y)*edge
  }
  return {x,y}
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
  for (const track of tracks) {
    const segment = track.segment(tick)
    if (contact(a, b, segment.a, segment.b, radius) !== Infinity) return true
  }
  return false
}
