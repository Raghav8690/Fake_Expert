import { characterClips, type Clip } from '../shared/sounds'

let enabled=true
try { enabled=localStorage.getItem('practice-sound')!=='false' } catch { /* Storage is optional. */ }
export const soundEnabled=()=>enabled
let context:AudioContext|undefined
let sequence=0
let playing:AudioBufferSourceNode|undefined
const buffers=new Map<Clip,Promise<AudioBuffer>>()

// Resume during a local gesture so incoming room events can play on mobile too.
export function unlockAudio() {
  if(!enabled || !window.AudioContext)return
  context??=new AudioContext()
  if(context.state!=='running')void context.resume().catch(()=>{})
}
export function stopAudio() {
  sequence++
  playing?.stop()
  playing=undefined
}
export function setSoundEnabled(value:boolean) {
  enabled=value
  try {localStorage.setItem('practice-sound',String(value))} catch { /* Keep the tab preference. */ }
  if(value)unlockAudio()
  else stopAudio()
}
export async function playClip(clip:Clip) {
  if(!enabled || !context)return
  const ctx=context
  const request=++sequence
  try {
    let buffer=buffers.get(clip)
    if(!buffer){
      buffer=fetch('/Audios/'+clip+'.mp3').then(async response=>{
        if(!response.ok)throw Error('Audio unavailable')
        return ctx.decodeAudioData(await response.arrayBuffer())
      }).catch(error=>{buffers.delete(clip);throw error})
      buffers.set(clip,buffer)
    }
    const decoded=await buffer
    if(request!==sequence || ctx.state!=='running')return
    playing?.stop()
    const source=ctx.createBufferSource()
    source.buffer=decoded
    source.connect(ctx.destination)
    source.onended=()=>{source.disconnect();if(playing===source)playing=undefined}
    playing=source
    source.start()
  } catch { /* A failed clip must not interrupt the game. */ }
}
export function previewCharacter(id:string) {
  const clip=characterClips.get(id)
  if(clip){unlockAudio();void playClip(clip)}
}
