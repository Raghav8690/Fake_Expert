export class Sound {
  private ctx?: AudioContext
  private enabled = false

  set(enabled: boolean) {
    this.enabled = enabled
    if (!enabled) { this.stop(); return }
    try {
      this.ctx ??= new AudioContext()
      void this.ctx.resume().catch(() => {})
    } catch { /* Silent play */ }
  }

  play(cue: 'pickup'|'warning'|'death'|'near'|'power'|'gate'|'warp') {
    const ctx = this.ctx
    if (!this.enabled || !ctx || ctx.state !== 'running') return
    if (cue === 'death') {
      // A little ghost swoop followed by three descending chuckles.
      const chirp = (offset:number, pitch:number, peak:number, end:number, length:number) => {
        const start = ctx.currentTime + offset
        const voice = ctx.createOscillator(), volume = ctx.createGain()
        voice.type = 'triangle'
        voice.frequency.setValueAtTime(pitch, start)
        voice.frequency.exponentialRampToValueAtTime(peak, start+length*.27)
        voice.frequency.exponentialRampToValueAtTime(end, start+length)
        volume.gain.setValueAtTime(0,start)
        volume.gain.linearRampToValueAtTime(.23,start+.015)
        volume.gain.linearRampToValueAtTime(.12,start+length*.7)
        volume.gain.exponentialRampToValueAtTime(.0001,start+length)
        voice.connect(volume).connect(ctx.destination)
        voice.start(start)
        voice.stop(start+length)
      }
      chirp(0,360,740,145,.37)
      chirp(.35,230,390,180,.16)
      chirp(.51,210,350,160,.17)
      chirp(.68,190,310,90,.31)
      return
    }
    const notes = {pickup:[660,990], warning:[330,330], near:[880],power:[523,659,784,1046],
      gate:[440,660,880,1320], warp:[987,740,493,329,247,329,493,740,987,1480]}[cue]
    notes.forEach((hz,index) => {
      const at = ctx.currentTime + index*.11
      const tone = ctx.createOscillator(), volume = ctx.createGain()
      tone.frequency.value = hz
      volume.gain.setValueAtTime(cue === 'near' ? .025 : .085, at)
      volume.gain.exponentialRampToValueAtTime(.0001, at+.2)
      tone.connect(volume).connect(ctx.destination)
      tone.start(at)
      tone.stop(at+.21)
    })
  }

  stop() {
    void this.ctx?.close().catch(() => {})
    this.ctx = undefined
  }
}
