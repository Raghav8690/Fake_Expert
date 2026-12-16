import type { Point } from './tracks.ts'

const left = ['ArrowLeft', 'KeyA'], right = ['ArrowRight', 'KeyD']
const up = ['ArrowUp', 'KeyW'], down = ['ArrowDown', 'KeyS']
const directions = [...left,...right,...up,...down]
const boostKeys = ['ShiftLeft','ShiftRight','Space']

export class Controls {
  private held = new Set<string>()
  private stick = {x:0, y:0}
  private touch?: Point & {id:number, area:HTMLElement}
  private booster?: number

  value() {
    if (this.touch) return this.stick
    const on = (keys: string[]) => Number(keys.some(key => this.held.has(key)))
    return {x:on(right)-on(left), y:on(down)-on(up)}
  }

  get boosting() {
    return this.booster!==undefined || boostKeys.some(code=>this.held.has(code))
  }

  key(code: string, pressed: boolean) {
    const direction = directions.includes(code)
    if (!direction && !boostKeys.includes(code)) return
    if (pressed) this.held.add(code)
    else this.held.delete(code)
    return direction ? 'move' : 'boost'
  }

  private releaseStick() {
    if (this.touch) {
      const {area} = this.touch
      area.firstElementChild?.removeAttribute('style')
      delete area.dataset.active
    }
    this.touch = undefined
    this.stick = {x:0,y:0}
  }

  clear() {
    this.held.clear()
    this.booster = undefined
    this.releaseStick()
  }

  attach(surface:HTMLElement, pad:HTMLElement, boost:HTMLElement, start:()=>void) {
    const update = (event:PointerEvent) => {
      if (this.touch?.id!==event.pointerId) return
      const {area} = this.touch
      const knob = area.firstElementChild as HTMLElement
      const x = event.clientX-this.touch.x, y = event.clientY-this.touch.y
      const d = Math.hypot(x,y)
      const range = area===pad ? 24 : 40
      const dead = area===pad ? 4 : 8
      const scale = d<=dead ? 0 : Math.min(1,(d-dead)/range)/d
      this.stick = {x:x*scale,y:y*scale}
      knob.style.translate = (this.stick.x*range)+'px '+(this.stick.y*range)+'px'
      if (scale) start()
    }
    const release = (e:PointerEvent) => {
      if (this.touch?.id===e.pointerId) this.releaseStick()
    }
    for (const area of [surface,pad]) {
      area.onpointerdown = e => {
        if (this.touch || e.button!==0) return
        area.setPointerCapture(e.pointerId)
        const rect = area.getBoundingClientRect()
        const x = area===pad ? rect.left+rect.width/2 : e.clientX
        const y = area===pad ? rect.top+rect.height/2 : e.clientY
        this.touch = {x,y,id:e.pointerId,area}
        if (area===surface) {
          const knob = area.firstElementChild as HTMLElement
          knob.style.left = (x-rect.left)+'px'
          knob.style.top = (y-rect.top)+'px'
        }
        area.dataset.active = 'true'
        update(e)
      }
      area.onpointermove = update
      area.onpointercancel = area.onlostpointercapture = area.onpointerup = release
    }

    // Capture a second finger independently. Lifting it must not stop steering.
    boost.onpointerdown = e => {
      if (this.booster!==undefined || e.button!==0) return
      e.preventDefault()
      boost.setPointerCapture(e.pointerId)
      this.booster = e.pointerId
    }
    boost.onpointercancel = boost.onlostpointercapture = boost.onpointerup = e => {
      if (this.booster===e.pointerId) this.booster = undefined
    }
    return () => {
      this.clear()
      for (const area of [surface,pad,boost]) {
        area.onpointerdown = area.onpointermove = area.onpointercancel = area.onlostpointercapture = area.onpointerup = null
      }
    }
  }
}
