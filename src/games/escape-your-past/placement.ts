import { BLOCK, CAP, LOOP, RADIUS, STEP, hits, move } from './tracks.ts'
import type { Point, Track } from './tracks.ts'

export const PICKUP = RADIUS + 11
const cells = Array.from({length: 64}, (_, i) => ({x: 48 + 72*(i%8), y: 48 + 72*Math.floor(i/8)}))

export function shuffle(seed: number) {
  const order = [...cells]
  for (let i = order.length - 1; i > 0; i--) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    const j = Math.floor(seed / 4294967296 * (i+1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return {seed, order}
}

export function safeDiamond(order: Point[], last: Point | null, player: Point,
                            t: number, active: Track[], recording: Track, blocks: Point[] = []) {
  // Even the longest approach crosses at most one loop boundary.
  // The incoming track already has the samples needed after that boundary.
  const next = [...active, recording].slice(-CAP)
  const reset = t + LOOP - t%LOOP
  const paths = (tick: number) => tick < reset ? active : next

  function clear(goal: Point) {
    for (let i = t; i < t + 30; i++) {
      if (hits(paths(i), i, goal, goal, 48)) return false
    }
    return true
  }

  function reachable(goal: Point, diagonalFirst: boolean) {
    let p = player
    for (let i = t; i < t + LOOP; i++) {
      const dx = goal.x - p.x, dy = goal.y - p.y
      if (Math.hypot(dx, dy) <= PICKUP) return true
      const x = Math.abs(dx), y = Math.abs(dy)
      const diagonal = diagonalFirst ? Math.min(x,y) > STEP : Math.abs(x-y) <= STEP
      const end = move(p, {
        x: diagonal || x > y ? Math.sign(dx) : 0,
        y: diagonal || x < y ? Math.sign(dy) : 0,
      })
      if (blocks.some(block => Math.abs(block.x-end.x)<BLOCK+RADIUS && Math.abs(block.y-end.y)<BLOCK+RADIUS)) return false
      if (hits(paths(i), i, p, end, 2 * RADIUS)) return false
      p = end
    }
    return false
  }

  return order.find(cell => cell !== last && Math.hypot(player.x-cell.x, player.y-cell.y) > 72 &&
    clear(cell) && (reachable(cell, true) || reachable(cell, false))) ?? null
}
