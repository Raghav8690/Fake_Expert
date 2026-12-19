/** A complete sample. A missed update never needs a delta replay. */
export type DropSnapshot = {
  tick: number
  drop: number
  x: number
  z: number
  stars: number
  height: number
  settled: boolean
  observers: number
  basket: number
  riding: 'carousel' | 'balloon' | 'slide' | null
  held: number | null
  nearby: number | null
  props: (PropPose | null)[]
}

/** Desired horizontal direction and a one-shot jump. Never a position. */
export type Drive = {x: number, z: number, jump: boolean}
export type PropPose = [number, number, number, number, number, number, number]
export type ToyAction = {action: 'pick' | 'throw' | 'put', id: number, yaw: number, pitch: number}
