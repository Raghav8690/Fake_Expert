import type { Frame } from './simulation.ts'

export class Replay {
  private frames: Frame[] = []
  private cursor = 0
  push(frame: Frame) {
    // A final contact frame replaces the safe frame at the same tick.
    if (frame.killer !== undefined) this.cursor = (this.cursor + 300) % 301
    this.frames[this.cursor] = frame
    this.cursor = (this.cursor + 1) % 301
  }
  read() {
    return this.frames.slice(this.cursor).concat(this.frames.slice(0, this.cursor))
  }
}
