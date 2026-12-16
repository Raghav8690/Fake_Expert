import {boards, theme, WARP} from './boards.ts'
import {BLOCK, type Point} from './tracks.ts'
import type {Wind} from './boards.ts'

type Brush = CanvasRenderingContext2D
const tau = Math.PI*2
const sparkle = new Path2D('M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9')
const arrow = new Path2D('M-7 -10L3 0L-7 10M4 -10L14 0L4 10')
const rays = new Path2D('M-8 0H8M0 -8V8')

export function disc(c: Brush, p: Point, r: number, fill: string) {
  c.fillStyle = fill
  c.beginPath()
  c.arc(p.x,p.y,r,0,tau)
  c.fill()
}

export function line(c: Brush, points: Point[], color: string, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  for (const p of points) c.lineTo(p.x,p.y)
  c.stroke()
}

function planet(c:Brush,x:number,y:number,r:number,tone:string) {
  c.save()
  c.translate(x,y)
  c.rotate(-.38)
  c.lineWidth = 5
  c.strokeStyle = tone
  const ring = (start:number) => {
    c.beginPath()
    c.ellipse(0,0,1.62*r,.35*r,0,start,start+Math.PI)
    c.stroke()
  }
  ring(Math.PI)
  const ball = c.createRadialGradient(-r*.38,-r*.48,0,0,0,r)
  ball.addColorStop(0,'#f5ccff')
  ball.addColorStop(.45,tone)
  ball.addColorStop(1,'#5831b0')
  c.fillStyle = ball
  c.beginPath()
  c.arc(0,0,r,0,tau)
  c.fill()
  c.strokeStyle = '#e0b4ff'
  ring(0)
  c.restore()
}

// Paint large gradients, scenery and the full grid only when the view changes.
let cache:HTMLCanvasElement | undefined
let cacheKey = ''
function scenery(w:number,h:number,level:number) {
  level %= boards.length
  const key = w+'-'+level
  if (cache && cacheKey===key) return cache
  const canvas = document.createElement('canvas')
  canvas.width = w*2
  canvas.height = h*2
  const c = canvas.getContext('2d')!
  c.scale(2,2)
  const {sky,light,accent} = theme(level)
  const bg = c.createRadialGradient(w*.47,h*.42,0,w*.5,h*.5,Math.hypot(w,h)*.56)
  bg.addColorStop(0,light)
  bg.addColorStop(1,sky)
  c.fillStyle = bg
  c.fillRect(0,0,w,h)

  c.save()
  c.globalAlpha = .28
  if (level===0) {
    planet(c,w*.11,h*.14,42,'#a278ff')
    planet(c,w*.89,h*.84,66,'#ff86c9')
  } else if (level===1) {
    const y = h*.32
    disc(c,{x:w/2,y},138,'#ffc174')
    c.fillStyle = light
    for (let i=0;i<10;i++) c.fillRect(w/2-140,y-32+i*18,280,i+2)
    for (let i=0;i<18;i++) {
      const x = i*w/17
      line(c,[{x,y:h},{x:w*.5+(x-w*.5)*.32,y}],accent,2)
    }
  } else if (level===2) {
    for (let i=0;i<38;i++) {
      c.save()
      c.translate(i%2 ? w : 0,(i*127)%h)
      c.scale(i%2 ? -1 : 1,1)
      const peak = 40+(i*31)%105
      c.fillStyle = i%3 ? '#87eaff88' : '#aceaff'
      c.fill(new Path2D('M0 -52L'+peak+' 27L0 15Z'))
      c.fillStyle = '#5f9bfe'
      c.fill(new Path2D('M0 15L'+peak+' 27L0 54Z'))
      c.restore()
    }
  } else if (level===3) {
    for (let i=0;i<15;i++) {
      const x = (i*193)%w, y = (i*137)%h
      for (let j=-2;j<=2;j++) disc(c,{x:x+j*32,y},46-Math.abs(j)*9,'#9cffe844')
    }
  } else {
    c.translate(w/2,h/2)
    for (let i=0;i<17;i++) {
      const r = 80+i*27
      c.rotate(.13)
      c.strokeStyle = i%2 ? '#cc5abd' : '#844edd'
      c.lineWidth = 5
      c.strokeRect(-r,-r,r*2,r*2)
    }
  }
  c.restore()
  for (let x=12;x<w;x+=48) {
    line(c,[{x,y:0},{x,y:h}], accent+'26',1)
    for (let y=12;y<h;y+=48) disc(c,{x,y},1.45,accent+'66')
  }
  for (let y=12;y<h;y+=48) line(c,[{x:0,y},{x:w,y}],accent+'26',1)
  for (let i=1;i<=158;i++) {
    const p = {x:(i*761)%w,y:(i*i*97+3*i)%h}
    disc(c,p,i%3*.6+.52,i%4 ? '#fff5' : accent)
  }
  cache = canvas
  cacheKey = key
  return canvas
}

export function backdrop(c:Brush,w:number,h:number,level:number,time:number,inset:number) {
  c.drawImage(scenery(w,h,level),0,0,w,h)
  const {sky,accent} = theme(level)
  for (let i=1;i<=18;i++) {
    c.save()
    c.translate((57+i*137)%w,(97+i*223)%h)
    const scale = .62+.22*Math.sin(time*.04+i)
    c.scale(scale,scale)
    c.fillStyle = i%3===0 ? '#ffe58ccc' : '#e9e4ff96'
    c.fill(sparkle)
    c.restore()
  }
  if (inset) {
    c.save()
    c.beginPath()
    c.rect(0,0,w,h)
    c.rect(inset,inset,w-inset*2,h-inset*2)
    c.clip('evenodd')
    c.fillStyle = sky+'ea'
    c.fillRect(0,0,w,h)
    for (let i=-h;i<w;i+=32) line(c,[{x:i,y:h},{x:i+h,y:0}],accent+'25',9)
    c.strokeStyle = accent
    c.lineWidth = 8
    c.shadowBlur = 20
    c.shadowColor = accent
    c.strokeRect(inset,inset,w-inset*2,h-inset*2)
    c.restore()
  }
  for (let i=0;i<4;i++) {
    c.save()
    c.translate(i%2 ? w-inset : inset, i<2 ? inset : h-inset)
    c.scale(i%2 ? -1:1,i<2 ? 1:-1)
    line(c,[{x:9,y:51},{x:9,y:19},{x:19,y:9},{x:51,y:9}],accent,4)
    line(c,[{x:61,y:9},{x:68,y:9}],accent,4)
    c.restore()
  }
}

export function breeze(c:Brush,w:number,h:number,wind:Wind,time:number) {
  c.save()
  c.translate(w/2,h/2)
  c.rotate(Math.atan2(wind.y,wind.x))
  const length = wind.x ? w:h, breadth = wind.x ? h:w
  for (let i=0;i<20;i++) {
    c.save()
    c.translate((i*313+time*(wind.active?8:1))%length-length/2,(i+.5)*breadth/20-breadth/2)
    c.strokeStyle = wind.active ? '#d8fffb89' : '#fff6ae82'
    c.lineWidth = 4
    c.stroke(arrow)
    if (wind.active) line(c,[{x:-22,y:0},{x:-70,y:0}],'#c1fff857',3)
    c.restore()
  }
  c.restore()
}

const shell = new Path2D()
shell.roundRect(-BLOCK,-BLOCK,BLOCK*2,BLOCK*2,13)
const brow = new Path2D('M-20 -10L-5 -4M5 -4L20 -10')
const horns = new Path2D('M-24 -18Q-29 -25 -24 -34L-10 -24M24 -18Q29 -25 24 -34L10 -24')
const teeth = new Path2D('M-12 12H-4L-8 19ZM5 12H13L9 19Z')
const scowl = new Path2D('M-15 13Q0 4 15 13Q0 28 -15 13')
const ink = '#3b133b'
export function block(c:Brush,p:Point,age:number,level:number) {
  const style = theme(level)
  c.save()
  c.translate(p.x,p.y)
  if (age<18) {
    const scale = 1 - Math.cos(age*.3)*Math.pow(1-age/18,2)
    c.scale(scale,scale)
  }
  c.lineWidth = 4
  c.strokeStyle = '#351033'
  c.stroke(shell)
  c.fillStyle = '#d5355d'
  c.fill(shell)
  c.fillStyle = style.block
  c.beginPath()
  c.roundRect(-28,-28,56,49,12)
  c.fill()
  c.strokeStyle = '#ffb177'
  c.lineWidth = 3
  c.stroke(shell)
  c.fillStyle = style.ice ? '#d8faff' : '#ffd48c'
  c.strokeStyle = ink
  c.stroke(horns)
  c.fill(horns)
  line(c,[{x:-12,y:-23},{x:6,y:-23}],'#ff9890',3)
  for (const side of [-1,1]) {
    disc(c,{x:12*side,y:0},8.5,'#fff4c9')
    disc(c,{x:10*side,y:0},4.6,ink)
    disc(c,{x:20*side,y:10},3,'#ec375a')
  }
  c.lineWidth = 5
  c.stroke(brow)
  c.fillStyle = ink
  c.fill(scowl)
  c.fillStyle = '#fff5dc'
  c.fill(teeth)
  if ((p.x+p.y)%5<2) {
    disc(c,{x:1,y:19},4,'#ff9aca')
    line(c,[{x:1,y:17},{x:1,y:19}],'#bb3c7d',1.4)
  }
  c.restore()
}

export function portal(c:Brush,p:Point,w:number,h:number,time:number) {
  c.save()
  c.translate(p.x,p.y)
  c.shadowColor = '#ffce25'
  c.shadowBlur = 16
  disc(c,{x:0,y:0},31,'#25133a')
  c.shadowBlur = 0
  c.lineWidth = 4
  for (let i=0;i<4;i++) {
    const angle = time*.06+i*1.5
    c.beginPath()
    c.arc(0,0,31-i*6,angle,angle+tau*.84)
    c.strokeStyle = i%2 ? '#ff9927' : '#ffed73'
    c.stroke()
  }
  c.rotate(Math.atan2(p.y-h/2,p.x-w/2))
  c.translate(-53+Math.sin(time*.1)*5,0)
  c.strokeStyle = '#fff497'
  c.stroke(arrow)
  c.restore()
}

// Expand out from the actual gate, stream past the camera, then open onto
// the next arena. Motion is driven by simulation frames so pausing freezes it.
export function tunnelRide(c:Brush,p:Point,w:number,h:number,level:number,warp:number,reduced:boolean,avatar:string) {
  const t = warp/WARP, next = theme(level+1)
  const mid = {x:w/2,y:h/2}
  const enter = Math.min(1,t*3), exit = Math.max(0,(t-.74)/.26)
  c.save()
  if (exit>0) backdrop(c,w,h,level+1,0,0)
  if (reduced) {
    c.fillStyle = next.sky
    c.fillRect(0,0,w,h)
  } else {
    c.globalAlpha = 1-exit
    c.translate(p.x+(mid.x-p.x)*enter,p.y+(mid.y-p.y)*enter)
    c.beginPath()
    c.arc(0,0,33+enter*enter*600,0,tau)
    c.clip()
    c.fillStyle = next.sky
    c.fillRect(-w,-h,w*2,h*2)
    for (let i=0;i<42;i++) {
      const z = (i/42+t*1.4)%1, r = 24+z**3*700
      c.rotate(.37+t*.023)
      c.strokeStyle = i%4 ? next.accent+'77' : '#ffe176'
      c.lineWidth = 1+z*6
      c.beginPath()
      c.arc(0,0,r,0,tau*.91)
      c.stroke()
      c.save()
      c.translate(r,0)
      c.stroke(rays)
      c.restore()
    }
    c.rotate(t*tau*2)
    c.textAlign='center'
    c.textBaseline='middle'
    c.font='64px sans-serif'
    c.fillText(avatar,0,0)
  }
  c.restore()
}
