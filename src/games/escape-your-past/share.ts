import {challengePath, seconds, VERSION} from './challenge.ts'
import {draw} from './draw.ts'
import type { Frame } from './simulation.ts'
import {LOOP} from './tracks.ts'

export function shareText(seed: number, last: Frame) {
  const url = location.origin + challengePath(seed, {ticks:last.tick, points:last.points})
  const text = 'I lost to myself at '+seconds(last.tick)+' seconds. '+last.ghosts.length+
    (last.ghosts.length === 1 ? ' ghost, ' : ' ghosts, ')+last.points+' points. Can you last longer?'
  return {title:'Escape Your Past', text, url}
}

export async function scoreImage(seed: number, frames: Frame[], avatar: string) {
  const last = frames[frames.length-1]
  const canvas = document.createElement('canvas')
  canvas.width=1080
  canvas.height=1920
  const c=canvas.getContext('2d')
  if (!c) return null
  c.fillStyle='#241837'
  c.fillRect(0,0,1080,1920)
  c.fillStyle='#bd9bff'
  c.fillRect(0,0,1080,320)
  c.fillRect(0,1600,1080,320)
  c.textAlign='center'
  const label = (text: string, y: number, size: number, color = '#fffbec') => {
    c.fillStyle=color
    c.font='900 '+size+'px "Nunito Variable", sans-serif'
    c.fillText(text,540,y,1000)
  }
  label('I LOST TO MYSELF.',202,87,'#241837')
  label('Escape Your Past',520,96)
  label(seconds(last.tick)+' s',680,146,'#ffdc47')
  label(last.ghosts.length+(last.ghosts.length === 1 ? ' ghost' : ' ghosts')+'   /   '+last.points+' points',768,56)
  c.save()
  c.translate(240,810)
  draw(c,last,frames.slice(-90),false,avatar,last.killer! - last.killer!%LOOP)
  c.restore()
  label('Challenge #'+seed+'   •   v'+VERSION,1490,44)
  label('Can you last longer?',1740,80,'#241837')
  label(location.host+challengePath(seed),1825,34,'#241837')
  const blob = await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'))
  return blob ? new File([blob],'escape-your-past.png',{type:'image/png'}) : null
}
