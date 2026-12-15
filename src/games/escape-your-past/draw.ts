import {seconds} from './challenge.ts'
import {BLOCK, RADIUS, type Point} from './tracks.ts'
import type {Frame, Power} from './simulation.ts'
import {displayName, type Profile} from './storage.ts'

type Brush = CanvasRenderingContext2D
const yellow = '#ffdc57'
const ink = '#241539'
const diamondShape = new Path2D('M-14 -3L-8 -11H8L14 -3L0 13Z')
const ghostBody = new Path2D('M-16 14V0C-16 -22 16 -22 16 0V14Q16 18 11 14L7 11L2 15Q0 17 -2 15L-7 11L-12 15Q-16 18 -16 14Z')
const bolt = new Path2D('M2 -13L-9 2H-1L-3 13L10 -3H2Z')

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

function grid() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1200
  const c = canvas.getContext('2d')!
  c.scale(2,2)
  const sky = c.createRadialGradient(302,258,25,302,258,430)
  sky.addColorStop(0,'#302450')
  sky.addColorStop(1,'#17142f')
  c.fillStyle = sky
  c.fillRect(0,0,600,600)
  for (let i=0; i<=600; i+=50) {
    line(c,[{x:i,y:0},{x:i,y:600}], '#433566', 1)
    line(c,[{x:0,y:i},{x:600,y:i}], '#433566', 1)
    for (let j=0; j<=600; j+=50) disc(c,{x:i,y:j},1.6,'#695592')
  }
  for (let i=0; i<4; i++) {
    c.save()
    c.translate(300,300)
    c.rotate(Math.PI/2*i)
    line(c,[{x:-291,y:-248},{x:-291,y:-291},{x:-248,y:-291}], '#b98eff', 4)
    line(c,[{x:-291,y:-236},{x:-291,y:-228}], '#7550b3', 4)
    c.restore()
  }
  return canvas
}

const background = grid()
function diamond(c: Brush, p: Point) {
  c.save()
  c.translate(p.x,p.y)
  c.fillStyle = '#39deb5'
  c.shadowColor = '#3ae5cf'
  c.shadowBlur = 13
  c.fill(diamondShape)
  c.shadowBlur = 0
  c.lineWidth = 1.8
  c.strokeStyle = '#8effe3'
  c.stroke(diamondShape)
  c.fillStyle = '#96ffdf'
  c.fill(new Path2D('M-7 -3L0 13L7 -3L0 -11Z'))
  line(c,[{x:-13,y:-3},{x:13,y:-3}],'#e3fff5',1.6)
  c.restore()
}

function block(c:Brush,p:Point) {
  c.save()
  c.translate(p.x,p.y)
  c.beginPath()
  c.roundRect(-BLOCK,-BLOCK,BLOCK*2,BLOCK*2,6)
  c.fillStyle = '#632e4a'
  c.fill()
  c.strokeStyle = '#ff8274'
  c.lineWidth = 3
  c.stroke()
  c.clip()
  for (let x=-45;x<24;x+=14) line(c,[{x,y:18},{x:x+28,y:-18}],'#ff8274',6)
  c.restore()
}

function power(c:Brush, p:Point & {kind:Power}) {
  c.save()
  c.translate(p.x,p.y)
  const color = p.kind === 'vanish' ? '#74d8ff' : yellow
  c.shadowColor = color
  c.shadowBlur = 14
  disc(c,{x:0,y:0},17,color)
  c.shadowBlur = 0
  c.fillStyle = c.strokeStyle = ink
  if (p.kind === 'rush') c.fill(bolt)
  else {
    c.lineWidth = 2.8
    c.stroke(new Path2D('M-11 0Q0 -14 11 0Q0 14 -11 0ZM-9 -10L9 10'))
    disc(c,{x:0,y:0},3,ink)
  }
  c.restore()
}

function ghost(c: Brush, p: Point, danger: boolean, size=1) {
  c.save()
  c.translate(p.x,p.y)
  c.scale(size,size)
  c.fillStyle = danger ? '#ff637c' : '#bb91ff'
  c.strokeStyle = danger ? '#ffd1cb' : '#e8d2ff'
  c.lineWidth = 1.3
  c.fill(ghostBody)
  c.stroke(ghostBody)
  // One wide eye, one stitched eye and a fang over a lopsided tongue.
  disc(c,{x:-6,y:-3},6,ink)
  disc(c,{x:-6,y:-3},4.4,'#fffaf2')
  disc(c,{x:-4.5,y:-2},2.7,ink)
  c.lineWidth = 3.1
  c.strokeStyle = ink
  c.stroke(new Path2D('M3 -7L10 -1M3 -1L10 -7'))
  c.fillStyle = ink
  c.fill(new Path2D('M-8 4Q1 7 10 2Q8 13 -2 11Q-7 10 -8 4'))
  c.fillStyle = '#fff'
  c.fill(new Path2D('M-5 5L-3 8L-1 5Z'))
  c.fillStyle = '#ff567e'
  c.fill(new Path2D('M1 8Q3 7 6 7L6 11C6 15 0 15 1 8'))
  c.restore()
}

function hero(c:Brush, frame:Frame, avatar:string) {
  const {player:p,vanish,near} = frame
  c.save()
  if (vanish) {
    disc(c,p,RADIUS+3,'#76dcff')
    disc(c,p,RADIUS,'#232351')
    c.globalAlpha = .5
  } else {
    disc(c,p,RADIUS+1,near ? '#fff' : yellow)
  }
  c.font = '29px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(avatar,p.x,p.y+1)
  c.restore()
}

export function draw(c: Brush, frame: Frame, trail: Frame[], reduced: boolean, avatar:string, culprit?: number) {
  c.save()
  c.lineCap = c.lineJoin = 'round'
  c.drawImage(background,0,0,600,600)
  const {ghosts,player,warnings,tick} = frame
  for (const b of frame.blocks) block(c,b)
  for (const gem of frame.diamonds) diamond(c,gem)
  if (frame.power) power(c,frame.power)
  if (!reduced) {
    line(c,trail.map(f=>f.player),frame.vanish ? '#76dcff88' : '#ffc74266',8)
    for (const g of ghosts) {
      c.setLineDash([5,6])
      // Each ghost now loops on its own clock. Never draw across a reset.
      line(c,trail.flatMap(f=>f.ghosts.filter(other=>other.start===g.start && other.phase<=g.phase)),
        culprit === g.start ? '#ff777d' : '#b899ff80',6)
      c.setLineDash([])
    }
  }
  for (const path of warnings) {
    c.setLineDash([5,5])
    line(c,path,'#ff989e',3)
    c.beginPath()
    c.arc(path[0].x,path[0].y,21,0,2*Math.PI)
    c.stroke()
    c.setLineDash([])
  }
  for (const g of ghosts) {
    c.globalAlpha = culprit !== undefined && g.start !== culprit ? .55 : 1
    ghost(c,g,g.start === culprit)
  }
  c.globalAlpha = 1
  hero(c,frame,avatar)
  if (frame.pickup) {
    c.font = 'bold 18px sans-serif'
    c.fillStyle = '#8dffe7'
    c.fillText('+10',frame.pickup.x-15,frame.pickup.y-18)
  }
  if (frame.killer !== undefined) {
    // An idle player and the first ghost occupy exactly the same spot.
    const caught = ghosts.find(g=>g.start===culprit)
    if (caught && Math.hypot(caught.x-player.x,caught.y-player.y)<RADIUS) ghost(c,caught,true,1.4)
    c.strokeStyle = '#ff7878'
    c.lineWidth = 3
    c.beginPath()
    c.arc(player.x,player.y,43,0,2*Math.PI)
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

// A harmless demonstration on the ready screen. Only the emoji is shared.
export function preview(c: Brush, time: number, reduced: boolean, profile:Profile, diamonds:Point[]) {
  c.save()
  // Keep the demo clear of the two opening diamonds, whatever the seed.
  const occupied = diamonds.map(p=>Number(p.x>=300) + 2*Number(p.y>=300))
  const corner = [0,1,2,3].find(i=>!occupied.includes(i)) ?? 0
  const x = (v:number)=>corner%2 ? 600-v : v
  const y = (v:number)=>corner>=2 ? 600-v : v
  const path = [{x:x(95),y:y(196)},{x:x(95),y:y(122)},{x:x(220),y:y(122)}]
  c.lineCap='round'
  c.setLineDash([6,9])
  line(c,path,'#c4adfa',4)
  c.setLineDash([])
  const progress = reduced ? 1.6 : Math.sin(time/1460)*.99+1
  const a = path[Math.floor(progress)], b = path[Math.floor(progress)+1]
  ghost(c,{x:a.x+(b.x-a.x)*(progress%1),y:a.y+(b.y-a.y)*(progress%1)},false,1.38)
  c.textAlign = 'center'
  c.font = '900 20px "Nunito Variable",sans-serif'
  c.fillStyle = '#dec9ff'
  c.fillText('Your ghost',x(159),y(74))
  c.fillStyle = yellow
  c.fillText(displayName(profile),300,260,190)
  c.fill(new Path2D('M294 268H306L300 275Z'))
  c.restore()
}
