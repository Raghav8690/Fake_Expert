import {seconds} from './challenge.ts'
import {LOOP, RADIUS, type Point} from './tracks.ts'
import type {Frame} from './simulation.ts'

type Brush = CanvasRenderingContext2D
const yellow = '#ffdc47'
const purple = '#bd96ff'

function disc(c: Brush, p: Point, r: number, fill: string) {
  c.fillStyle = fill
  c.beginPath()
  c.arc(p.x,p.y,r,0,Math.PI*2)
  c.fill()
}

function line(c: Brush, points: Point[], color: string, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  for (const p of points) c.lineTo(p.x,p.y)
  c.stroke()
}

function background(c: Brush) {
  c.fillStyle = '#201934'
  c.fillRect(0,0,600,600)
  for (let i=0; i<=600; i+=50) {
    line(c,[{x:i,y:0},{x:i,y:600}], '#342951', 1.2)
    line(c,[{x:0,y:i},{x:600,y:i}], '#342951', 1.2)
    for (let j=0; j<=600; j+=50) disc(c,{x:i,y:j},1.8,'#554477')
  }
  for (let i=0; i<4; i++) {
    c.save()
    c.translate(300,300)
    c.rotate(Math.PI/2*i)
    line(c,[{x:-294,y:-246},{x:-294,y:-294},{x:-246,y:-294}], '#9a72e4', 4)
    c.restore()
  }
}

function diamond(c: Brush, p: Point) {
  c.save()
  c.translate(p.x,p.y)
  c.rotate(Math.PI/4)
  c.fillStyle = '#48efd1'
  c.shadowColor = '#3ae5cf'
  c.shadowBlur = 16
  c.fillRect(-7,-7,14,14)
  c.shadowBlur = 0
  c.fillStyle = '#e6fff8'
  c.fillRect(-4,-4,5,5)
  c.restore()
}

function ghost(c: Brush, p: Point, danger: boolean) {
  disc(c,p,RADIUS,danger ? '#ff686f' : purple)
  disc(c,p,RADIUS-3,'#462761')
  for (const x of [-4,4]) disc(c,{x:p.x+x,y:p.y-1},2.3,'#fff9ee')
}

function hero(c: Brush, p: Point, near = false) {
  disc(c,p,RADIUS,near ? '#fff' : yellow)
  for (const x of [-3,4]) disc(c,{x:p.x+x,y:p.y-1},2.2,'#291b2d')
  line(c,[{x:p.x-3,y:p.y+5},{x:p.x,y:p.y+6},{x:p.x+3,y:p.y+5}],'#291b2d',1.6)
}

export function draw(c: Brush, frame: Frame, trail: Frame[], reduced: boolean, culprit?: number) {
  c.save()
  c.lineCap = c.lineJoin = 'round'
  background(c)
  const {diamond:gem, ghosts, player, warnings, tick} = frame
  if (gem) diamond(c,gem)
  if (!reduced) {
    line(c,trail.map(f=>f.player),'#ffc74266',8)
    const recent = trail.filter(f => f.tick >= tick-tick%LOOP)
    for (const g of ghosts) {
      c.setLineDash([5,6])
      line(c,recent.flatMap(f=>f.ghosts.filter(other=>other.start===g.start)),
        culprit === g.start ? '#ff777d' : '#b899ff80',6)
      c.setLineDash([])
    }
  }
  for (const path of warnings) {
    c.setLineDash([5,5])
    line(c,path,'#ff989e',3)
    c.beginPath()
    c.arc(path[0].x,path[0].y,17,0,2*Math.PI)
    c.stroke()
    c.setLineDash([])
  }
  for (const g of ghosts) {
    c.globalAlpha = culprit !== undefined && g.start !== culprit ? .55 : 1
    ghost(c,g,g.start === culprit)
  }
  c.globalAlpha = 1
  hero(c,player,frame.near)
  if (frame.pickup) {
    c.font = 'bold 18px sans-serif'
    c.fillStyle = '#8dffe7'
    c.fillText('+10',frame.pickup.x-15,frame.pickup.y-18)
  }
  if (frame.killer !== undefined) {
    c.strokeStyle = '#ff7878'
    c.lineWidth = 3
    c.beginPath()
    c.arc(player.x,player.y,40,0,2*Math.PI)
    c.stroke()
    const x = Math.min(460,Math.max(140, player.x))
    const y = player.y < 85 ? player.y+65 : player.y-65
    c.fillStyle = '#1a102b'
    c.fillRect(x-136,y-18,272,36)
    c.textAlign = 'center'
    c.font = 'bold 17px sans-serif'
    c.fillStyle = '#fff1dc'
    c.fillText('Now '+seconds(tick)+' s  /  You at '+seconds(frame.killer)+' s',x,y+6)
  }
  c.restore()
}

// Preview the same turn twice without touching a real run or its random state.
export function preview(c: Brush, time: number, reduced: boolean) {
  const path = [{x:345,y:129},{x:448,y:129},{x:448,y:195},{x:508,y:195}]
  c.save()
  c.setLineDash([6,7])
  line(c,path,'#c4adfa',3)
  const phase = reduced ? 0 : time/1700 % 3
  const a = path[Math.floor(phase)], b = path[Math.floor(phase)+1]
  ghost(c,{x:a.x+(b.x-a.x)*(phase%1), y:a.y+(b.y-a.y)*(phase%1)},false)
  c.fillStyle = '#cbb3ff'
  c.font = 'bold 17px sans-serif'
  c.fillText('Your ghost',343,99)
  c.fillStyle = yellow
  c.fillText('You',283,267)
  c.restore()
}
