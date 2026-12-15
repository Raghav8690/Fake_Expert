import { CAP, LOOP, RADIUS, Track, centre, contact, interpolate, move } from './tracks.ts'
import type { Point } from './tracks.ts'
import { PICKUP, safeDiamond, shuffle } from './placement.ts'

export type Ghost = Point & {start: number}
export type Frame = {
  tick: number
  player: Point
  ghosts: Ghost[]
  warnings: Point[][]
  diamond: Point | null
  points: number
  killer?: number
  pickup?: Point
  near: boolean
}

export class Run {
  ticks = 0
  points = 0
  player = centre()
  tracks: Track[] = []
  recording = new Track()
  diamond: Point | null = null
  killer?: number
  private seed: number
  private candidates: Point[] = []
  private last: Point | null = null
  private retryAt = 0
  private nearUntil = 0
  private pickup?: Point
  private pickupUntil = 0

  constructor(seed: number) {
    this.seed = seed
    this.recording.put(0, this.player)
    this.place()
  }

  private place() {
    if (this.candidates.length === 0) {
      const {seed, order} = shuffle(this.seed)
      this.candidates = order
      this.seed = seed
    }
    this.diamond = safeDiamond(this.candidates, this.last, this.player, this.ticks, this.tracks, this.recording)
    if (!this.diamond) this.retryAt = this.ticks + 30
    else this.candidates = []
  }

  private rotate() {
    const spare = this.tracks.length === CAP ? this.tracks.shift() : undefined
    this.tracks.push(this.recording)
    this.recording = spare ?? new Track()
    this.recording.start = this.ticks
    this.recording.put(0, this.player)
  }

  frame(fraction = 0): Frame {
    const k = this.ticks % LOOP
    const warnings = k < LOOP - 60 ? [] : [...this.tracks, this.recording].slice(-CAP).map(track =>
      Array.from({length: 11}, (_, i) => track.at(i * 6)))
    return {
      tick: this.ticks, player: this.player, points: this.points, diamond: this.diamond, warnings,
      ghosts: this.tracks.map(track => ({
        start: track.start, ...interpolate(track.at(k), track.at(k+1), fraction),
      })),
      killer: this.killer, pickup: this.ticks < this.pickupUntil ? this.pickup : undefined,
      near: this.ticks < this.nearUntil,
    }
  }

  step(input: Point): Frame {
    if (this.killer !== undefined) return this.frame(this.contactTime)
    const k = this.ticks % LOOP
    const end = move(this.player, input)
    let first = Infinity, culprit: Track | undefined, near = false
    for (const track of this.tracks) {
      const a = track.at(k), b = track.at(k+1)
      const hit = contact(this.player, end, a, b, RADIUS * 2)
      if (hit < first) { first = hit; culprit = track }
      if (k < LOOP-1 && Math.hypot(this.player.x-a.x, this.player.y-a.y) <= 30 &&
          Math.hypot(end.x-b.x, end.y-b.y) > 30) near = true
    }
    if (culprit) {
      this.killer = culprit.start + k
      this.contactTime = first
      this.player = interpolate(this.player, end, first)
      return this.frame(first)
    }
    if (near && this.ticks >= this.nearUntil + 48) this.nearUntil = this.ticks + 12
    if (this.diamond && contact(this.player, end, this.diamond, this.diamond, PICKUP) !== Infinity) {
      this.points += 10
      this.pickup = this.last = this.diamond
      this.pickupUntil = this.ticks + 22
      this.diamond = null
    }
    this.player = end
    this.recording.put(k+1, end)
    this.ticks++
    // Prepare the next tick before showing its frame or selecting a pickup.
    if (this.ticks % LOOP === 0) this.rotate()
    if (!this.diamond && this.ticks >= this.retryAt) this.place()
    return this.frame()
  }

  private contactTime = 0
}
