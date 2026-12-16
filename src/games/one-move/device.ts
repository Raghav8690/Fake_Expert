const prefix='one-move:v1:'

export function read(key:string) {
  try {return localStorage.getItem(prefix+key)} catch {return null}
}

export function save(key:string,value:string) {
  try {localStorage.setItem(prefix+key,value)} catch { /* Storage is optional. */ }
}

let audio:AudioContext|undefined
let lastNote=0

export function sound(cue:'launch'|'hit'|'star'|'win'|'end',combo=0) {
  try {
    const ctx=audio??=new AudioContext()
    if(ctx.state==='suspended') void ctx.resume().catch(()=>{})
    const now=ctx.currentTime
    if(cue==='hit' && now-lastNote<.052) return
    lastNote=now
    const tones=cue==='win'?[523,659,784,1047]:cue==='end'?[330,220]:
      cue==='launch'?[220,440]:cue==='star'?[880,1319]:[330*2**(Math.min(21,combo)/12)]
    tones.forEach((frequency,i)=>{
      const tone=ctx.createOscillator(),volume=ctx.createGain()
      const start=now+.078*i
      tone.type='triangle'
      tone.frequency.value=frequency
      volume.gain.setValueAtTime(.001,start)
      volume.gain.linearRampToValueAtTime(.115,start+.008)
      volume.gain.exponentialRampToValueAtTime(.001,start+.2)
      tone.connect(volume).connect(ctx.destination)
      tone.start(start)
      tone.stop(start+.21)
    })
  } catch { /* Play silently if Web Audio is unavailable. */ }
}

export function silence() {
  void audio?.close().catch(()=>{})
  audio=undefined
  lastNote=0
}
