import {percentages,type Cut,type Point} from './rules.ts'
import type {Shape} from './shapes.ts'

type Brush=CanvasRenderingContext2D
const ink='#211c32'
export const colors=['#ff896e','#8eacff']

function polygon(points:Point[]) {
  const path=new Path2D()
  path.moveTo(...points[0])
  for(const p of points.slice(1)) path.lineTo(...p)
  path.closePath()
  return path
}

// Both the interactive board and challenge PNG use the same 400-unit space.
export function paint(c:Brush,shape:Shape,result?:Cut,progress=1) {
  const outline=polygon(shape.points)
  const pieces=result?.halves ?? [{mask:null,x:0,y:0}]
  c.save()
  c.lineJoin='round'
  for(const [i,part] of pieces.entries()) {
    c.save()
    c.translate(part.x*progress,part.y*progress)
    const mask=part.mask && polygon(part.mask)
    if(mask) c.clip(mask)
    c.fillStyle=result?colors[i]:shape.color
    c.fill(outline)
    c.save()
    c.clip(outline)
    const gloss=c.createLinearGradient(0,80,0,335)
    gloss.addColorStop(0,'#ffffff52')
    gloss.addColorStop(.6,'#ffffff00')
    gloss.addColorStop(1,'#61227236')
    c.fillStyle=gloss
    c.fillRect(0,0,400,400)
    c.lineWidth=15
    c.strokeStyle='#ffffff75'
    c.stroke(outline)
    c.strokeStyle='#2a123626'
    c.translate(0,-10)
    c.lineWidth=6
    c.stroke(outline)
    c.translate(0,10)
    if(mask) {
      c.strokeStyle=ink
      c.lineWidth=3
      c.stroke(mask)
    }
    c.restore()
    c.lineWidth=3.5
    c.strokeStyle=ink
    c.stroke(outline)
    c.restore()
  }
  c.restore()
}

export function drawLine(c:Brush,start:Point,end:Point) {
  c.save()
  c.lineCap='round'
  c.beginPath()
  c.moveTo(...start)
  c.lineTo(...end)
  c.lineWidth=2.6
  c.strokeStyle='white'
  c.stroke()
  c.setLineDash([8,7])
  c.strokeStyle=ink
  c.lineWidth=1.3
  c.stroke()
  c.setLineDash([])
  for(const p of [start,end]) {
    c.beginPath()
    c.arc(...p,5,0,Math.PI*2)
    c.fillStyle='#ff7053'
    c.fill()
    c.stroke()
  }
  c.restore()
}

export async function scoreCard(shape:Shape,result:Cut,score:number,seed:number,single:boolean) {
  const canvas=document.createElement('canvas')
  canvas.width=1080
  canvas.height=1350
  const c=canvas.getContext('2d')
  if(!c) return
  const label=(text:string,y:number,size:number,x=540,max=965)=>{
    c.textAlign='center'
    c.font=size+'px "Archivo Black", sans-serif'
    c.fillStyle=ink
    c.fillText(text,x,y,max)
  }
  c.fillStyle='#acf0dc'
  c.fillRect(0,0,1080,1350)
  c.lineWidth=7
  c.strokeStyle=ink
  c.fillStyle='#fffbec'
  c.beginPath()
  c.roundRect(50,45,980,1255,50)
  c.fill()
  c.stroke()
  label('Perfect Cut',160,86)
  label(score.toFixed(2)+(single?' / 100':' / 500'),282,94)
  label((single?'Practice':'Cut 5 of 5')+' · '+shape.name,356,40)
  c.save()
  c.translate(216,342)
  c.scale(1.62,1.62)
  paint(c,shape,result)
  c.restore()
  percentages(result.percent).forEach((p,i)=>{
    const x=i?755:325
    c.fillStyle=colors[i]
    c.beginPath()
    c.roundRect(x-182,953,364,114,35)
    c.fill()
    c.stroke()
    label(p,1030,62,x,340)
  })
  label('Playroom  /  Challenge #'+seed,1165,39)
  label(location.host+'/games/perfect-cut/',1243,34,540,890)
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve))
  if(blob) return new File([blob],'perfect-cut.png',{type:'image/png'})
}
