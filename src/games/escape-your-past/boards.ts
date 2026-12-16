import {HEIGHT, WIDTH, type Point} from './tracks.ts'
import {TILE} from './placement.ts'

export const CLEAR = 5 * 60
export const WARP = 84
export const boards = [
  {name:'Orbit Arcade', tip:'Angry blocks stay put. Find a way around.', accent:'#b79aff',
    joke:'Your biggest rival knows all your moves.', block:'#ff665f', sky:'#191238', light:'#402776', rings:0, ice:false, wind:false, blocks:12},
  {name:'Crush Club', tip:'Walls close in. Head for the middle!', accent:'#ff9975',
    joke:'That was a tight squeeze.', block:'#ff8845', sky:'#301439', light:'#812d58', rings:1, ice:false, wind:false, blocks:9},
  {name:'Slip City', tip:'Slippery floor! Start your turns early.', accent:'#7ceaff',
    joke:'Past you remembered the brakes.', block:'#879aff', sky:'#0c2245', light:'#135584', rings:0, ice:true, wind:false, blocks:14},
  {name:'Gust Town', tip:'Push against the arrows when the wind hits.', accent:'#69fbd2',
    joke:'Blame the wind. We saw nothing.', block:'#ff738c', sky:'#0f2541', light:'#145c67', rings:0, ice:false, wind:true, blocks:15},
  {name:'Chaos Core', tip:'Ice, gusts AND closing walls. Good luck!', accent:'#ff80cf',
    joke:'Five worlds later, it’s still you.', block:'#f957c9', sky:'#290c3d', light:'#742474', rings:2, ice:true, wind:true, blocks:6},
]
export const theme = (level:number) => boards[level % boards.length]

export const TARGET = 100
export const BOOST = 1.65

// Progress controls pressure. A slow player can learn the board without a
// timer filling every lane. Keep the first few drops well apart even on a sprint.
export function pace(level:number, collected:number) {
  const circuit = Math.min(3,Math.floor(level/boards.length))
  const fraction = Math.min(1,collected/TARGET)
  const stage = Math.min(4,Math.floor(fraction*5))
  const pressure = Math.min(1,fraction*(.5+.55*fraction))
  const maxBlocks = theme(level).blocks
  return {
    gems:10-stage,
    refill:6+stage*6,
    ghosts:1+stage+Number(collected>=92),
    blocks:1+Math.floor((maxBlocks-1)*pressure),
    blockDelay:60*(6-stage)-circuit*15,
  }
}

export const insetAt = (level:number, age:number) =>
  theme(level).rings*TILE * Math.min(1,Math.max(0,age-CLEAR)/(75*60))

export type Wind = Point & {active:boolean}
export function windAt(level:number, age:number, seed:number):Wind | null {
  if (!theme(level).wind || age<CLEAR) return null
  const tick = age-CLEAR, phase = tick%300
  if (phase<90) return null
  const index = (seed + level + Math.floor(tick/300)) % 4
  const direction = [{x:1,y:0},{x:0,y:-1},{x:-1,y:0},{x:0,y:1}][index]
  return {...direction,active:phase>=165}
}

export function steer(input:Point, previous:Point, ice:boolean, wind:Wind|null) {
  const d = Math.max(1,Math.hypot(input.x,input.y))
  const drift = ice ? .935 : 0
  const gust = wind?.active ? .42 : 0
  const axis = (target:number, old:number, push:number) =>
    drift*old + (1-drift)*(target/d + push*gust)
  return {x:axis(input.x,previous.x,wind?.x ?? 0),y:axis(input.y,previous.y,wind?.y ?? 0)}
}

// Seed the edge separately from pickup shuffles. All four outer lanes are
// reserved. Keep the gate clear of the player so entry is always deliberate.
export function tunnelAt(seed:number, level:number, player:Point, occupied:Point[], inset:number) {
  const hash = Math.imul(seed ^ Math.imul(level+1,0x9e3779b9),0x85ebca6b) >>> 0
  const side = hash >>> 30
  const vertical = side % 2 === 0
  const edge = inset + 31
  const length = (vertical ? HEIGHT : WIDTH) - 2*inset
  const count = Math.floor(length/TILE)
  const choices = Array.from({length:count},(_,i)=>{
    const along = inset + (length-(count-1)*TILE)/2 + TILE*((i+hash)%count)
    return vertical ? {x:side===0 ? edge : WIDTH-edge,y:along}
      : {x:along,y:side===1 ? edge : HEIGHT-edge}
  })
  const far = choices.filter(p=>Math.hypot(p.x-player.x,p.y-player.y)>100)
  const clear = (p:Point)=>occupied.every(o=>Math.hypot(p.x-o.x,p.y-o.y)>55)
  return far.find(clear) ?? far[0] ?? choices.find(clear) ?? choices[0]
}
