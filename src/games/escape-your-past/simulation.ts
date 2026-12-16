import { CAP, LOOP, RADIUS, Track, centre, contact, interpolate, move } from './tracks.ts'
import type { Point } from './tracks.ts'
import { PICKUP, TILE, connected, inside, safeDiamond, shuffle } from './placement.ts'
import {CLEAR, WARP, insetAt, interval, progress, steer, theme, tunnelAt, windAt, type Wind} from './boards.ts'

export const powers = {
  vanish: {name: 'Invisibility', duration: 5, effect: 'Pass through ghosts'},
  rush: {name: 'Diamond Rush', duration: 8, effect: 'Three extra diamonds on the grid'},
}
export type Power = keyof typeof powers
export type Ghost = Point & {start: number, phase: number}
export type Block = Point & {born:number}
export type Frame = {
  level: number
  age: number
  warp: number
  tunnel: Point | null
  inset: number
  wind: Wind | null
  culprit?: number
  tick: number
  player: Point
  ghosts: Ghost[]
  warnings: Point[][]
  diamonds: Point[]
  blocks: Block[]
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
  blocks: Block[] = []
  power: Frame['power'] = null
  killer?: number
  level = 0
  tunnel: Point | null = null
  private entered = 0
  private warp = 0
  private velocity = {x:0,y:0}
  private arenaSeed: number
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
    this.arenaSeed = seed
    this.seed = seed
    this.recording.put(0, this.player)
    this.place()
  }

  // Tracks, spawns and warnings use board time. Scores and the source of a
  // fatal move use run time. Neither clock advances in the tunnel.
  private get age() { return this.ticks-this.entered }

  private candidates() {
    const {seed, order} = shuffle(this.seed)
    this.seed = seed
    const used = [...this.diamonds,...this.blocks]
    if (this.power) used.push(this.power)
    const limit = theme(this.level).rings*TILE
    return order.filter(cell => inside(cell,limit) &&
      (!this.tunnel || Math.hypot(cell.x-this.tunnel.x,cell.y-this.tunnel.y)>55) &&
      !used.some(p => p.x === cell.x && p.y === cell.y))
  }

  private vacant() {
    return safeDiamond(this.candidates(), this.last, this.player, this.age, this.tracks, this.recording, this.blocks)
  }

  private place() {
    if (this.level && this.age<CLEAR) return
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
    this.recording.start = this.age
    this.recording.put(0, this.player)
    this.power = null
    this.retryAt = 0
    this.nextPower = (this.age / LOOP) % 2 ? 'vanish' : 'rush'
  }

  private fillBoard() {
    const board = theme(this.level)
    const fill = progress(this.level,this.age)
    const limit = board.rings*TILE
    const goal = Math.ceil(fill*board.blocks)
    const order = this.candidates()
    const blocks = [...this.blocks]
    for (const p of order) {
      if (blocks.length>=goal) break
      if (!inside(p,limit+TILE) || Math.hypot(p.x-this.player.x,p.y-this.player.y)<108) continue
      if (this.tracks.some(t=>Math.hypot(p.x-t.at(0).x,p.y-t.at(0).y)<54)) continue
      if (connected([...blocks,p],limit)) blocks.push({...p,born:this.age})
    }
    this.blocks = blocks
    // Open on schedule even if every remaining cell would seal off a lane.
    if (fill===1) {
      const occupied = this.power ? [...this.diamonds,this.power] : this.diamonds
      const ghosts = this.tracks.map(track=>track.segment(this.age).a)
      const gate = tunnelAt(this.arenaSeed,this.level,this.player,[...occupied,...ghosts])
      this.tunnel = gate
      const away = (p:Point)=>Math.hypot(gate.x-p.x,gate.y-p.y)>55
      this.diamonds = this.diamonds.filter(away)
      if (this.power && !away(this.power)) this.power = null
    }
  }

  private arrive() {
    this.entered = this.ticks
    this.level++
    this.player = centre()
    this.velocity = {x:0,y:0}
    this.tracks = []
    this.recording = new Track()
    this.recording.put(0,this.player)
    this.diamonds = []
    this.blocks = []
    this.last = this.power = this.tunnel = null
    this.nextPower = this.pickup = undefined
    this.nearUntil = this.retryAt = this.warp = 0
  }

  frame(fraction = 0): Frame {
    const tick = this.ticks, age = this.age
    const upcoming = this.tracks.filter((track,i) => {
      // The oldest ghost can still wrap just before it retires.
      const horizon = i===0 && this.tracks.length===CAP ? Math.min(60,LOOP-age%LOOP-1) : 60
      return track.phase(age+horizon) < track.phase(age)
    })
    if (age%LOOP >= LOOP-60) upcoming.push(this.recording)
    return {
      level:this.level, age, warp:this.warp, tunnel:this.tunnel,
      inset:insetAt(this.level,age), wind:windAt(this.level,age,this.arenaSeed),
      culprit:this.killer===undefined ? undefined : this.killer - (this.killer-this.entered)%LOOP,
      tick, player:this.player, points:this.points, diamonds:this.diamonds, blocks:this.blocks, power:this.power,
      vanish:Math.max(0,this.vanishUntil-tick), rush:Math.max(0,this.rushUntil-tick),
      warnings: upcoming.map(track => Array.from({length:11}, (_,i) => track.at(i*6))),
      ghosts:this.tracks.map(track => {
        const {a,b,k} = track.segment(age)
        return {start:this.entered+track.start, phase:k, ...interpolate(a,b,fraction)}
      }),
      killer:this.killer, pickup:tick < this.pickupUntil ? this.pickup : undefined,
      near:tick < this.nearUntil,
    }
  }

  step(input: Point): Frame {
    if (this.killer !== undefined) return this.frame(this.contactTime)
    if (this.warp) {
      if (++this.warp > WARP) this.arrive()
      return this.frame()
    }
    const wind = windAt(this.level,this.age,this.arenaSeed)
    this.velocity = steer(input,this.velocity,this.age>=CLEAR && theme(this.level).ice,wind)
    const end = move(this.player, this.velocity, this.blocks, insetAt(this.level,this.age+1))
    let first = Infinity, source: number | undefined, near = false
    if (this.ticks >= this.vanishUntil) {
      for (const track of this.tracks) {
        const {a,b,k} = track.segment(this.age)
        const hit = contact(this.player, end, a, b, RADIUS*2)
        if (hit < first) { first = hit; source = track.start+k }
        const edge = RADIUS*2 + 6
        if (k < LOOP-1 && Math.hypot(this.player.x-a.x, this.player.y-a.y) <= edge &&
            Math.hypot(end.x-b.x, end.y-b.y) > edge) near = true
      }
    }
    if (source !== undefined) {
      this.killer = this.entered+source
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
    const entering = this.tunnel && contact(this.player,end,this.tunnel,this.tunnel,38)!==Infinity
    this.player = end
    this.recording.put(this.age%LOOP+1,end)
    this.ticks++
    if (this.age % LOOP === 0) this.rotate()
    if (entering) this.warp = 1
    if (!this.tunnel && this.age>=CLEAR && (this.age-CLEAR)%interval(this.level)===0) this.fillBoard()
    this.place()
    return this.frame()
  }
}
