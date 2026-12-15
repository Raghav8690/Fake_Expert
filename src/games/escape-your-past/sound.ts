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

  play(cue: 'pickup'|'warning'|'death'|'near') {
    const ctx = this.ctx
    if (!this.enabled || !ctx || ctx.state !== 'running') return
    const notes = {pickup:[660,990], warning:[330,330], death:[495,330,165], near:[880]}[cue]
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
