import Phaser from 'phaser'
import {compare, newSeed, challengePath, parseChallenge} from './challenge.ts'
import {Controls} from './input.ts'
import {draw, project} from './draw.ts'
import {Run, type Frame} from './simulation.ts'
import {Replay} from './replay.ts'
import {Sound} from './sound.ts'
import {loadRecords, updateRecords, soundSetting, setSound, resetRecords} from './storage.ts'
import {readProfile, saveProfile, type Profile} from './storage.ts'
import {HEIGHT, WIDTH, interpolate, LOOP} from './tracks.ts'

type Mode = 'ready' | 'playing' | 'paused' | 'countdown' | 'over' | 'replay'
const stepMs = 1000/60

export class Session {
  challenge = parseChallenge(location.search)
  run = new Run(this.challenge.seed)
  frame = this.run.frame()
  records = loadRecords()
  previous = this.records
  sound = soundSetting()
  profile = readProfile()
  mode: Mode = 'ready'
  countdown = 0
  frames: Frame[] = []
  refresh = () => {}
  private replay = new Replay()
  private audio = new Sound()
  private controls = new Controls()
  private trail: Frame[] = []
  private previousFrame?: Frame
  private accumulator = 0
  private last = 0
  private index = 0
  private endCountdown = 0
  private reduced = matchMedia('(prefers-reduced-motion: reduce)')
  private dirty = true
  private wide = matchMedia('(orientation: landscape)')

  get record() {
    return compare(this.run,this.previous.best) > 0
  }

  customize(profile: Profile) {
    if (this.mode !== 'ready') return
    this.profile = profile
    saveProfile(profile)
    this.dirty = true
    this.refresh()
  }

  toggleSound() {
    this.sound = !this.sound
    setSound(this.sound)
    this.audio.set(this.sound)
    this.audio.play('pickup')
    this.refresh()
  }

  resetRecords() {
    if (confirm('Clear your Escape Your Past records on this device?')) {
      this.records = resetRecords()
      this.refresh()
    }
  }

  private change(mode: Mode) {
    this.mode = mode
    this.accumulator = 0
    this.last = performance.now()
    this.dirty = true
    this.previousFrame = undefined
    this.refresh()
  }

  start() {
    if (this.mode !== 'ready') return
    this.audio.set(this.sound)
    this.replay.push(this.frame)
    this.change('playing')
  }

  retry(fresh = false) {
    if (fresh) this.challenge = {seed:newSeed()}
    if (fresh || !this.challenge.target) {
      history.replaceState(null,'',challengePath(this.challenge.seed))
      this.challenge.notice = undefined
    }
    this.run = new Run(this.challenge.seed)
    this.frame = this.run.frame()
    this.controls.clear()
    this.audio.stop()
    this.trail = []
    this.frames = []
    this.replay = new Replay()
    this.change('ready')
  }

  pause() {
    this.controls.clear()
    this.audio.stop()
    if (this.mode === 'replay') this.finishReplay()
    if (this.mode === 'playing' || this.mode === 'countdown') this.change('paused')
  }

  resume() {
    if (this.mode !== 'paused') return
    this.audio.set(this.sound)
    this.countdown = 3
    this.endCountdown = performance.now()+1800
    this.change('countdown')
  }

  watch() {
    this.index = 0
    this.frame = this.frames[0]
    this.trail = []
    this.change('replay')
  }

  finishReplay() {
    this.frame = this.frames[this.frames.length-1]
    this.trail = this.frames.slice(-20)
    this.change('over')
  }

  private advance() {
    const prev = this.frame
    if (this.mode === 'replay') {
      if (this.index === this.frames.length-1) { this.finishReplay(); return }
      this.frame = this.frames[++this.index]
    } else {
      this.frame = this.run.step(project(this.controls.value(),this.wide.matches),this.controls.boosting)
      this.replay.push(this.frame)
      if (this.frame.killer !== undefined) {
        this.frames = this.replay.read()
        this.previous = this.records
        this.records = updateRecords(this.records, {ticks:this.run.ticks, points:this.run.points})
        this.controls.clear()
        this.audio.play('death')
        this.change('over')
        return
      }
      if (this.frame.vanish > prev.vanish || this.frame.rush > prev.rush) this.audio.play('power')
      if (this.frame.points !== prev.points) this.audio.play('pickup')
      if (this.frame.near && !prev.near) this.audio.play('near')
      if (this.frame.age%LOOP === LOOP-60 && !this.frame.warp) this.audio.play('warning')
      if (!prev.tunnel && this.frame.tunnel) this.audio.play('gate')
      if (!prev.warp && this.frame.warp) this.audio.play('warp')
    }
    const changed = prev.level!==this.frame.level
    if (changed) this.trail = []
    this.previousFrame = changed ? undefined : prev
    this.trail.push(this.frame)
    if (this.trail.length > 20) this.trail.shift()
    if (changed || this.frame.warp===1 || (!this.frame.warp && this.frame.age%3===0) || this.frame.points !== prev.points) this.refresh()
  }

  private render(c: CanvasRenderingContext2D) {
    const now = performance.now()
    const elapsed = now-this.last
    this.last = now
    if (this.mode === 'countdown') {
      const count = Math.ceil((this.endCountdown-now)/600)
      if (count <= 0) this.change('playing')
      else if (count !== this.countdown) { this.countdown = count; this.refresh() }
    } else if (this.mode === 'playing' || this.mode === 'replay') {
      // A slow foreground frame (e.g. painting a new board) isn't a pause.
      // Discard the stall so the player can't be caught during unseen time.
      this.accumulator += elapsed>250 ? stepMs : elapsed
      while (this.accumulator >= stepMs) {
        this.accumulator -= stepMs
        this.advance()
      }
    }
    if (this.mode !== 'playing' && this.mode !== 'replay' && !this.dirty &&
        (this.mode !== 'ready' || this.reduced.matches)) return
    this.dirty = false
    const culprit = this.frames.at(-1)?.culprit
    // Smooth high-refresh displays between complete ticks. Never interpolate
    // across a teleport, a retirement or the final collision.
    let visible = this.frame
    const prev = this.previousFrame
    if (prev && !visible.warp && visible.age % LOOP !== 0 && visible.killer === undefined) {
      const mix = this.accumulator / stepMs
      visible = {
        ...visible,
        player: interpolate(prev.player, visible.player, mix),
        ghosts: visible.ghosts.map((g,i) => prev.ghosts[i].phase > g.phase ? g :
          {...g, ...interpolate(prev.ghosts[i],g,mix)}),
      }
    }
    draw(c,visible,this.trail,this.reduced.matches,this.profile.avatar,culprit,
      this.wide.matches,this.mode==='ready' ? now*.06 : undefined)
  }

  mount(container: HTMLElement, surface: HTMLElement, pad: HTMLElement, boost: HTMLElement) {
    const unbind = this.controls.attach(surface,pad,boost,()=>this.start())
    const unlock = () => this.audio.set(this.sound)
    surface.addEventListener('pointerdown',unlock)
    surface.addEventListener('pointerup',unlock)
    const down = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]') ||
          e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.code==='Space' && this.mode!=='playing' && this.mode!=='countdown') return
      const action = this.controls.key(e.code,true)
      if (action) {
        e.preventDefault()
        if (action==='move' && !e.repeat) this.start()
      } else if (!e.repeat) {
        if (e.code === 'KeyP' || e.code === 'Escape') {
          if (this.mode === 'paused') this.resume()
          else this.pause()
        } else if (e.code === 'KeyR' && this.mode === 'over') this.retry()
      }
    }
    const up = (e: KeyboardEvent) => this.controls.key(e.code,false)
    // Mobile browser chrome can briefly blur the window while the page stays visible.
    const blur = () => this.controls.clear()
    const leave = () => this.pause()
    const visibility = () => { if (document.hidden) this.pause() }
    const canvas = document.createElement('canvas')
    container.append(canvas)
    const ratio = Math.min(window.devicePixelRatio || 1,2)
    const ctx = canvas.getContext('2d')!
    const game = new Phaser.Game({
      parent:container, canvas, type:Phaser.CANVAS, width:WIDTH*ratio, height:HEIGHT*ratio,
      banner:false, input:false, audio:{noAudio:true}, autoFocus:false,
      render:{clearBeforeRender:false}, transparent:true,
      callbacks:{postBoot: engine => {
        engine.events.on(Phaser.Core.Events.POST_RENDER, () => {
          const w = (this.wide.matches ? HEIGHT : WIDTH)*ratio
          const h = (this.wide.matches ? WIDTH : HEIGHT)*ratio
          if (canvas.width!==Math.round(w) || canvas.height!==Math.round(h)) {
            engine.scale.resize(Math.round(w),Math.round(h))
            this.dirty = true
          }
          ctx.setTransform(ratio,0,0,ratio,0,0)
          this.render(ctx)
        })
      }},
    })
    window.addEventListener('keydown',down)
    window.addEventListener('keyup',up)
    window.addEventListener('blur',blur)
    window.addEventListener('pagehide',leave)
    document.addEventListener('visibilitychange',visibility)
    return () => {
      this.audio.stop()
      game.destroy(true)
      unbind()
      surface.removeEventListener('pointerdown',unlock)
      surface.removeEventListener('pointerup',unlock)
      window.removeEventListener('keydown',down)
      window.removeEventListener('keyup',up)
      window.removeEventListener('blur',blur)
      window.removeEventListener('pagehide',leave)
      document.removeEventListener('visibilitychange',visibility)
    }
  }
}
