const prefix='perfect-cut:v1:'
export function read(key:string) {
  try {return localStorage.getItem(prefix+key)} catch {return null}
}
export function save(key:string,value:string) {
  try {localStorage.setItem(prefix+key,value)} catch { /* In-memory play still works. */ }
}
export function records() {
  function best(key:string,max:number) {
    const value=Number(read(key))
    return value>=0 && value<=max ? value : 0
  }
  return {cut:best('cut',100),five:best('five',500)}
}

export function record(previous:ReturnType<typeof records>,score:number,total?:number) {
  const existing=records()
  const cut=Math.max(existing.cut,previous.cut,score)
  const five=Math.max(existing.five,previous.five,total??0)
  save('cut',String(cut))
  save('five',String(five))
  return {cut,five}
}

let audio:AudioContext|undefined
export function chime(score:number) {
  try {
    const ctx=audio??=new AudioContext()
    void ctx.resume().catch(()=>{})
    const notes=score<0?[170]:score>=99?[523,659,784,1047]:[440,score>85?660:523]
    notes.forEach((hz,i)=>{
      const tone=ctx.createOscillator(),volume=ctx.createGain()
      const at=ctx.currentTime+i*.073
      tone.frequency.value=hz
      volume.gain.setValueAtTime(.001,at)
      volume.gain.linearRampToValueAtTime(.1,at+.012)
      volume.gain.exponentialRampToValueAtTime(.001,at+.21)
      tone.connect(volume).connect(ctx.destination)
      tone.start(at)
      tone.stop(at+.22)
    })
  } catch { /* Optional Web Audio. */ }
}
export function silence() {
  void audio?.close().catch(()=>{})
  audio=undefined
}
