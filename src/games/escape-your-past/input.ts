import type { Point } from './tracks.ts'

const left = ['ArrowLeft', 'KeyA'], right = ['ArrowRight', 'KeyD']
const up = ['ArrowUp', 'KeyW'], down = ['ArrowDown', 'KeyS']
const directions = [...left,...right,...up,...down]

export class Controls {
  private held = new Set<string>()
  private resetKnob?: () => void
  private stick = {x:0, y:0}
  private touch?: Point & {id:number}

  value() {
    if (this.touch) return this.stick
    const on = (keys: string[]) => Number(keys.some(key => this.held.has(key)))
    return {x:on(right)-on(left), y:on(down)-on(up)}
  }

  key(code: string, pressed: boolean) {
    if (!directions.includes(code)) return false
    if (pressed) this.held.add(code)
    else this.held.delete(code)
    return true
  }

  clear() {
    this.held.clear()
    this.resetKnob?.()
    this.touch = undefined
    this.stick = {x:0, y:0}
  }

  attach(area: HTMLElement, start: () => void) {
    const knob = area.firstElementChild as HTMLElement
    this.resetKnob = () => {
      knob.removeAttribute('style')
      delete area.dataset.active
    }
    const update = (event: PointerEvent) => {
      if (this.touch?.id !== event.pointerId) return
      const x = event.clientX-this.touch.x, y = event.clientY-this.touch.y
      const d = Math.hypot(x,y)
      const scale = d <= 8 ? 0 : Math.min(1, (d-8)/40) / d
      this.stick = {x:x*scale, y:y*scale}
      knob.style.translate = (this.stick.x*40)+'px '+(this.stick.y*40)+'px'
      if (scale) start()
    }
    area.onpointerdown = e => {
      if (this.touch || e.button !== 0) return
      area.setPointerCapture(e.pointerId)
      this.touch = {x:e.clientX, y:e.clientY, id:e.pointerId}
      const bounds = area.getBoundingClientRect()
      knob.style.left = (e.clientX-bounds.left)+'px'
      knob.style.top = (e.clientY-bounds.top)+'px'
      area.dataset.active = 'true'
    }
    area.onpointermove = update
    const release = (e: PointerEvent) => {
      if (this.touch && this.touch.id !== e.pointerId) return
      this.touch = undefined
      this.stick = {x:0,y:0}
      this.resetKnob?.()
    }
    area.onpointercancel = area.onlostpointercapture = area.onpointerup = release
    return () => {
      area.onpointerdown = area.onpointermove = area.onpointercancel = area.onlostpointercapture = area.onpointerup = null
    }
  }
}
