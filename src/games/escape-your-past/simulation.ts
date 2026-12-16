import { STEP, LOOP, RADIUS, Track, centre, contact, interpolate, move } from './tracks.ts'
import type { Point } from './tracks.ts'
import { PICKUP, TILE, connected, inside, safeDiamond, shuffle } from './placement.ts'
import {BOOST, CLEAR, TARGET, WARP, insetAt, pace, steer, theme, tunnelAt, windAt, type Wind} from './boards.ts'

export const powers = {
  vanish: {name: 'Invisibility', duration: 5, effect: 'Pass through ghosts'},
  rush: {name: 'Diamond Rush', duration: 8, effect: 'Three extra diamonds on the grid'},
}
export type Power = keyof typeof powers
export type Ghost = Point & {start: number, phase: number}
export type Block = Point & {born:number}
export type Frame = {
  collected: number
  boosting: boolean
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
  collected = 0
  private boosting = false
  private lastDrop = 0
  private finalInset?: number
  private refillAt = 0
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

  private vacant(nearby = false) {
    const order = this.candidates()
    // Prefer a short detour after a pickup. Keep seeded order within each band.
    if (nearby) {
      const distant = (p:Point) => Number(Math.hypot(p.x-this.player.x,p.y-this.player.y)>180)
      order.sort((a,b)=>distant(a)-distant(b))
    }
    return safeDiamond(order,this.last,this.player,this.age,this.tracks,this.recording,
      this.blocks,pace(this.level,this.collected).ghosts)
  }

  private place() {
    if (this.level && this.age<CLEAR) return
    if (this.ticks < this.retryAt) return
    if (this.nextPower) {
      const cell = this.vacant()
      if (cell) {
        this.power = {...cell,kind:this.nextPower}
        this.nextPower = undefined
      } else this.retryAt = this.ticks+30
    }
    if (this.tunnel) return
    const {gems,refill} = pace(this.level,this.collected)
    const wanted = gems + (this.ticks < this.rushUntil ? 3 : 0)
    if (this.diamonds.length > wanted) this.diamonds = this.diamonds.slice(0,wanted)
    if (this.ticks < this.refillAt) return
    // Fill the opening grid and Rush immediately. Later, stagger replacements.
    const burst = !this.collected || this.rushUntil===this.ticks+powers.rush.duration*60
    while (this.diamonds.length < wanted) {
      const cell = this.vacant(this.collected>0 || this.diamonds.length<2)
      if (!cell) { this.retryAt = this.ticks+15; return }
      this.diamonds = [...this.diamonds,cell]
      if (!burst) { this.refillAt = this.ticks+refill; break }
    }
  }

  private rotate() {
    const spare = this.tracks.length === pace(this.level,this.collected).ghosts ? this.tracks.shift() : undefined
    this.tracks.push(this.recording)
    this.recording = spare ?? new Track()
    this.recording.start = this.age
    this.recording.put(0, this.player)
    this.power = null
    this.retryAt = 0
    this.nextPower = this.tunnel || (this.age / LOOP) % 2 ? 'vanish' : 'rush'
  }

  private dropBlock() {
    const {blocks,blockDelay} = pace(this.level,this.collected)
    if (this.blocks.length>=blocks || this.age-this.lastDrop<blockDelay) return
    this.lastDrop = this.age
    const limit = theme(this.level).rings*TILE
    for (const p of this.candidates()) {
      if (!inside(p,limit+TILE) || Math.hypot(p.x-this.player.x,p.y-this.player.y)<108) continue
      if (this.tracks.some(t=>Math.hypot(p.x-t.at(0).x,p.y-t.at(0).y)<54)) continue
      if (!connected([...this.blocks,p],limit)) continue
      this.blocks = [...this.blocks,{...p,born:this.age}]
      break
    }
  }

  private openTunnel() {
    this.diamonds = []
    this.rushUntil = 0
    if (this.power?.kind==='rush') this.power = null
    if (this.nextPower==='rush') this.nextPower = undefined
    const occupied = this.tracks.map(track=>track.segment(this.age).a)
    if (this.power) occupied.push(this.power)
    this.finalInset = insetAt(this.level,this.age)
    const gate = tunnelAt(this.arenaSeed,this.level,this.player,occupied,this.finalInset)
    if (this.power && Math.hypot(gate.x-this.power.x,gate.y-this.power.y)<=55) this.power = null
    this.tunnel = gate
  }

  private arrive() {
    this.entered = this.ticks
    this.level++
    this.finalInset = undefined
    this.collected = this.lastDrop = this.refillAt = 0
    this.boosting = false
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
      const horizon = i===0 && this.tracks.length===pace(this.level,this.collected).ghosts ? Math.min(60,LOOP-age%LOOP-1) : 60
      return track.phase(age+horizon) < track.phase(age)
    })
    if (age%LOOP >= LOOP-60) upcoming.push(this.recording)
    return {
      collected:this.collected, boosting:this.boosting, level:this.level, age, warp:this.warp, tunnel:this.tunnel,
      inset:this.finalInset ?? insetAt(this.level,age), wind:windAt(this.level,age,this.arenaSeed),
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

  step(input: Point, boost = false): Frame {
    if (this.killer !== undefined) return this.frame(this.contactTime)
    if (this.warp) {
      if (++this.warp > WARP) this.arrive()
      return this.frame()
    }
    const wind = windAt(this.level,this.age,this.arenaSeed)
    this.velocity = steer(input,this.velocity,this.age>=CLEAR && theme(this.level).ice,wind)
    this.boosting = boost && (input.x!==0 || input.y!==0)
    const end = move(this.player,this.velocity,this.blocks,this.finalInset ?? insetAt(this.level,this.age+1),
      this.boosting ? STEP*BOOST : STEP)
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
      this.collected++
      this.pickup = this.last = gem
      this.pickupUntil = this.ticks + 22
      this.diamonds = this.diamonds.filter(d => d !== gem)
    }
    if (this.power && touches(this.power)) {
      const until = this.ticks + 1 + powers[this.power.kind].duration*60
      if (this.power.kind === 'vanish') this.vanishUntil = until
      else { this.rushUntil = until; this.refillAt = this.retryAt = 0 }
      this.power = null
    }
    const entering = this.tunnel && contact(this.player,end,this.tunnel,this.tunnel,38)!==Infinity
    this.player = end
    this.recording.put(this.age%LOOP+1,end)
    this.ticks++
    if (this.age % LOOP === 0) this.rotate()
    if (entering) this.warp = 1
    if (!this.tunnel && this.collected===TARGET) this.openTunnel()
    if (!this.tunnel && this.age>=CLEAR) this.dropBlock()
    this.place()
    return this.frame()
  }
}
