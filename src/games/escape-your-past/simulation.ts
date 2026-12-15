import { CAP, LOOP, RADIUS, Track, centre, contact, interpolate, move } from './tracks.ts'
import type { Point } from './tracks.ts'
import { PICKUP, safeDiamond, shuffle } from './placement.ts'

export const powers = {
  vanish: {name: 'Invisibility', duration: 5, effect: 'Pass through ghosts'},
  rush: {name: 'Diamond Rush', duration: 8, effect: 'Three extra diamonds on the grid'},
}
export type Power = keyof typeof powers
export type Ghost = Point & {start: number, phase: number}
export type Frame = {
  tick: number
  player: Point
  ghosts: Ghost[]
  warnings: Point[][]
  diamonds: Point[]
  blocks: Point[]
  power: (Point & {kind:Power}) | null
  vanish: number
  rush: number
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
  diamonds: Point[] = []
  blocks: Point[] = []
  power: Frame['power'] = null
  killer?: number
  private vanishUntil = 0
  private rushUntil = 0
  private nextPower?: Power
  private seed: number
  private last: Point | null = null
  private retryAt = 0
  private nearUntil = 0
  private pickup?: Point
  private pickupUntil = 0
  private contactTime = 0

  constructor(seed: number) {
    this.seed = seed
    this.recording.put(0, this.player)
    this.place()
  }

  private candidates() {
    const {seed, order} = shuffle(this.seed)
    this.seed = seed
    const used = [...this.diamonds,...this.blocks]
    if (this.power) used.push(this.power)
    return order.filter(cell => !used.some(p => p.x === cell.x && p.y === cell.y))
  }

  private vacant() {
    return safeDiamond(this.candidates(), this.last, this.player, this.ticks, this.tracks, this.recording, this.blocks)
  }

  private place() {
    const base = 2 + Math.ceil(this.tracks.length/2)
    const wanted = base + (this.ticks < this.rushUntil ? 3 : 0)
    if (this.diamonds.length > wanted) this.diamonds = this.diamonds.slice(0,wanted)
    if (this.ticks < this.retryAt) return
    // Replace arrays instead of mutating them. Replay frames keep the original grid.
    while (this.diamonds.length < wanted) {
      const cell = this.vacant()
      if (!cell) { this.retryAt = this.ticks+30; return }
      this.diamonds = [...this.diamonds,cell]
    }
    if (this.nextPower) {
      const cell = this.vacant()
      if (!cell) { this.retryAt = this.ticks+30; return }
      this.power = {...cell,kind:this.nextPower}
      this.nextPower = undefined
    }
  }

  private rotate() {
    const spare = this.tracks.length === CAP ? this.tracks.shift() : undefined
    this.tracks.push(this.recording)
    this.recording = spare ?? new Track()
    this.recording.start = this.ticks
    this.recording.put(0, this.player)
    this.power = null
    this.retryAt = 0
    this.nextPower = (this.ticks / LOOP) % 2 ? 'vanish' : 'rush'
    if (this.blocks.length < Math.min(4,this.tracks.length-1)) {
      // Blocks never land on a player, a pickup or a ghost's starting cell.
      const cell = this.candidates().find(p => p.x>80 && p.y>80 && p.x<520 && p.y<520 &&
        Math.hypot(p.x-this.player.x,p.y-this.player.y)>110 &&
        this.blocks.every(b => Math.hypot(p.x-b.x,p.y-b.y)>120) &&
        this.tracks.every(track => {
          const start = track.at(0)
          return Math.hypot(p.x-start.x,p.y-start.y)>54
        }))
      if (cell) this.blocks = [...this.blocks,cell]
    }
  }

  frame(fraction = 0): Frame {
    const tick = this.ticks
    const upcoming = this.tracks.filter((track,i) => {
      // The oldest ghost can still wrap just before it retires.
      const horizon = i===0 && this.tracks.length===CAP ? Math.min(60,LOOP-tick%LOOP-1) : 60
      return track.phase(tick+horizon) < track.phase(tick)
    })
    if (tick%LOOP >= LOOP-60) upcoming.push(this.recording)
    return {
      tick, player:this.player, points:this.points, diamonds:this.diamonds, blocks:this.blocks, power:this.power,
      vanish:Math.max(0,this.vanishUntil-tick), rush:Math.max(0,this.rushUntil-tick),
      warnings: upcoming.map(track => Array.from({length:11}, (_,i) => track.at(i*6))),
      ghosts:this.tracks.map(track => {
        const {a,b,k} = track.segment(tick)
        return {start:track.start, phase:k, ...interpolate(a,b,fraction)}
      }),
      killer:this.killer, pickup:tick < this.pickupUntil ? this.pickup : undefined,
      near:tick < this.nearUntil,
    }
  }

  step(input: Point): Frame {
    if (this.killer !== undefined) return this.frame(this.contactTime)
    const end = move(this.player, input, this.blocks)
    let first = Infinity, source: number | undefined, near = false
    if (this.ticks >= this.vanishUntil) {
      for (const track of this.tracks) {
        const {a,b,k} = track.segment(this.ticks)
        const hit = contact(this.player, end, a, b, RADIUS*2)
        if (hit < first) { first = hit; source = track.start+k }
        const edge = RADIUS*2 + 6
        if (k < LOOP-1 && Math.hypot(this.player.x-a.x, this.player.y-a.y) <= edge &&
            Math.hypot(end.x-b.x, end.y-b.y) > edge) near = true
      }
    }
    if (source !== undefined) {
      this.killer = source
      this.contactTime = first
      this.player = interpolate(this.player,end,first)
      return this.frame(first)
    }
    if (near && this.ticks >= this.nearUntil+48) this.nearUntil = this.ticks+12
    const touches = (p:Point) => contact(this.player,end,p,p,PICKUP) !== Infinity
    const gem = this.diamonds.find(touches)
    if (gem) {
      this.points += 10
      this.pickup = this.last = gem
      this.pickupUntil = this.ticks + 22
      this.diamonds = this.diamonds.filter(d => d !== gem)
    }
    if (this.power && touches(this.power)) {
      const until = this.ticks + 1 + powers[this.power.kind].duration*60
      if (this.power.kind === 'vanish') this.vanishUntil = until
      else this.rushUntil = until
      this.power = null
    }
    this.player = end
    this.recording.put(this.ticks%LOOP+1,end)
    this.ticks++
    if (this.ticks % LOOP === 0) this.rotate()
    this.place()
    return this.frame()
  }
}
