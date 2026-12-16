import {seconds} from './challenge.ts'
import {HEIGHT, WIDTH, RADIUS, type Point} from './tracks.ts'
import type {Frame, Power} from './simulation.ts'
import {backdrop, block, breeze, disc, line, portal, tunnelRide} from './art.ts'
import {WARP} from './boards.ts'

type Brush = CanvasRenderingContext2D
const yellow = '#ffdc57'
const ink = '#241539'
const diamondShape = new Path2D('M-14 -3L-8 -11H8L14 -3L0 13Z')
const ghostBody = new Path2D('M-16 14V0C-16 -22 16 -22 16 0V14Q16 18 11 14L7 11L2 15Q0 17 -2 15L-7 11L-12 15Q-16 18 -16 14Z')
const bolt = new Path2D('M2 -13L-9 2H-1L-3 13L10 -3H2Z')

function diamond(c: Brush, p: Point) {
  c.save()
  c.translate(p.x,p.y)
  c.scale(1.32,1.32)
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

function hero(c:Brush, p:Point, {vanish,near,boosting}:Frame, avatar:string) {
  c.save()
  if (boosting) disc(c,p,RADIUS+5,'#58deff')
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

export function project(p:Point,wide:boolean):Point {
  return wide ? {x:p.y,y:p.x} : p
}

export function draw(c: Brush, frame: Frame, trail: Frame[], reduced: boolean, avatar:string,
                     culprit?:number, wide=false, demo?:number) {
  c.save()
  const view = (p:Point)=>project(p,wide)
  const w = wide ? HEIGHT : WIDTH, h = wide ? WIDTH : HEIGHT
  const {ghosts,warnings,tick,age,level,warp,tunnel,wind,inset} = frame
  const player = view(frame.player)
  const time = reduced ? 0 : demo ?? tick
  c.lineCap = c.lineJoin = 'round'
  if (warp && tunnel && (reduced || warp>=WARP/3)) {
    tunnelRide(c,view(tunnel),w,h,level,warp,reduced,avatar)
    c.restore()
    return
  }
  backdrop(c,w,h,level,time,inset)
  if (wind) breeze(c,w,h,{...wind,...view(wind)},time)
  for (const b of frame.blocks) block(c,view(b),reduced ? 18 : age-b.born,level)
  for (const gem of frame.diamonds) {
    const p = view(gem)
    // Keep the ready screen clear behind its title and play button.
    if (demo!==undefined && Math.abs(p.x-w/2)<245 && Math.abs(p.y-h/2)<h*.32) continue
    diamond(c,p)
  }
  if (frame.power) power(c,{...frame.power,...view(frame.power)})
  if (tunnel) portal(c,view(tunnel),w,h,time)
  if (demo!==undefined) {
    preview(c,time,w,h,avatar)
    c.restore()
    return
  }
  if (!reduced) {
    line(c,trail.map(f=>view(f.player)),frame.boosting ? '#52deffbd' : frame.vanish ? '#76dcff88' : '#ffc74266',frame.boosting ? 13 : 8)
    for (const g of ghosts) {
      c.setLineDash([5,6])
      // Each ghost now loops on its own clock. Never draw across a reset.
      line(c,trail.flatMap(f=>f.ghosts.filter(other=>other.start===g.start && other.phase<=g.phase)).map(view),
        culprit === g.start ? '#ff777d' : '#b899ff80',6)
      c.setLineDash([])
    }
  }
  for (const warning of warnings) {
    const path = warning.map(view)
    c.setLineDash([5,5])
    line(c,path,'#ff989e',3)
    c.beginPath()
    c.arc(path[0].x,path[0].y,21,0,2*Math.PI)
    c.stroke()
    c.setLineDash([])
  }
  for (const g of ghosts) {
    c.globalAlpha = culprit !== undefined && g.start !== culprit ? .55 : 1
    ghost(c,view(g),g.start === culprit)
  }
  c.globalAlpha = 1
  hero(c,player,frame,avatar)
  if (frame.pickup) {
    c.font = 'bold 18px sans-serif'
    c.fillStyle = '#8dffe7'
    c.fillText('+10',view(frame.pickup).x-15,view(frame.pickup).y-18)
  }
  if (frame.killer !== undefined) {
    // An idle player and the first ghost occupy exactly the same spot.
    const caught = ghosts.find(g=>g.start===culprit)
    if (caught && Math.hypot(caught.x-frame.player.x,caught.y-frame.player.y)<RADIUS) ghost(c,view(caught),true,1.4)
    c.strokeStyle = '#ff7878'
    c.lineWidth = 3
    c.beginPath()
    c.arc(player.x,player.y,43,0,2*Math.PI)
    c.stroke()
    const x = Math.min(w-140,Math.max(140, player.x))
    const y = player.y < 85 ? player.y+65 : player.y-65
    c.fillStyle = '#1a102b'
    c.fillRect(x-136,y-18,272,36)
    c.textAlign = 'center'
    c.font = 'bold 17px sans-serif'
    c.fillStyle = '#fff1dc'
    c.fillText('Now '+seconds(tick)+' s  /  You at '+seconds(frame.killer)+' s',x,y+6)
  }
  if (warp && tunnel) tunnelRide(c,view(tunnel),w,h,level,warp,reduced,avatar)
  c.restore()
}

// The ready screen illustrates how a ghost retraces a route.
function preview(c: Brush,time:number,w:number,h:number,avatar:string) {
  c.save()
  c.translate(w/2,h/2)
  const angle = time*.018
  c.setLineDash([8,12])
  c.lineDashOffset = -time*.26
  c.lineWidth = 4
  c.strokeStyle = '#d8bbffab'
  c.beginPath()
  c.moveTo(-w*.39,65)
  c.bezierCurveTo(-w*.38,210,-w*.17,0,0,0)
  c.bezierCurveTo(w*.25,0,w*.4,90,w*.39,-55)
  c.stroke()
  c.setLineDash([])
  for (const i of [-1,1]) {
    c.save()
    c.translate(i*w*.39,-i*60+Math.sin(angle+i)*13)
    c.rotate(i*.24+Math.sin(angle)*.12)
    ghost(c,{x:0,y:0},false,i===1?2.45:1.92)
    c.restore()
  }
  const center = {x:0,y:0}
  disc(c,center,51+Math.sin(angle*2)*4,'#ffde5222')
  disc(c,center,42,'#30173b')
  disc(c,center,39,yellow)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = '67px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'
  c.fillText(avatar,0,3)
  c.restore()
}
