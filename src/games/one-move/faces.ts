import {radius} from './round.ts'

export const faces=[
  {name:'Sunny',color:'#ffdb42',shadow:'#ff9628'},
  {name:'Chill',color:'#50f0db',shadow:'#0ba6ad'},
  {name:'Goofy',color:'#c7a0ff',shadow:'#8651de'},
  {name:'Crush',color:'#ff97ba',shadow:'#fa538a'},
  {name:'Fired up',color:'#ff965e',shadow:'#ec493d'},
  {name:'Dizzy',color:'#a3ee63',shadow:'#58b543'},
  {name:'Bleep',color:'#84ceff',shadow:'#5484df'},
  {name:'Boo',color:'#fffdf3',shadow:'#adb6d9'},
] as const

const ink='#151427'
export function drawFace(c:CanvasRenderingContext2D,index:number) {
  const face=faces[index]
  c.save()
  c.lineCap='round'
  c.lineJoin='round'
  function path(d:string,color:string,width=0) {
    const shape=new Path2D(d)
    if(width) {
      c.strokeStyle=color
      c.lineWidth=width
      c.stroke(shape)
    } else {
      c.fillStyle=color
      c.fill(shape)
    }
  }
  function circle(x:number,y:number,r:number,color:string) {
    c.fillStyle=color
    c.beginPath()
    c.arc(x,y,r,0,2*Math.PI)
    c.fill()
  }
  circle(0,0,radius,face.shadow)
  circle(0,-1.7,radius-1.7,face.color)
  path('M-10 -8Q-8 -11 -5 -11','#fff9',2.5)
  for(const sign of [-1,1]) {
    c.save()
    c.scale(sign,1)
    switch(face.name) {
      case 'Chill':
        path('M0 -5H13L11 1Q10 4 6 3Q3 3 2 -2H0Z',ink)
        path('M7 -3L5 -1','#a2dcff',1.5)
        break
      case 'Crush':
        path('M6 3C-4 -5 4 -10 6 -6C10 -10 16 -5 6 3','#dc1351')
        break
      case 'Dizzy':
        path('M3 -6L9 0M3 0L9 -6',ink,2.4)
        break
      case 'Bleep':
        path('M0 -7H10Q13 -7 13 -4V0Q13 3 10 3H0Z',ink)
        path('M6 -4V0','#73fff8',3)
        break
      case 'Goofy':
        if(sign===-1) {
          path('M9 -6L3 -2L9 0',ink,2.4)
          break
        }
        circle(6,-3,5,'white')
        circle(5,-3,2.7,ink)
        break
      case 'Fired up':
        path('M2 -4L10 -8',ink,2.8)
        circle(6,-3,2.3,ink)
        break
      default:
        path('M6 -5V-1',ink,3.7)
        path('M8 3H11','#ff7b64',2.7)
    }
    c.restore()
  }
  switch(face.name) {
    case 'Chill': path('M-5 6Q1 10 6 5',ink,2.3);break
    case 'Fired up': path('M-5 8Q0 3 5 8',ink,2.5);break
    case 'Bleep': path('M-4 7H4',ink,2.4);break
    case 'Dizzy': path('M-6 7Q-4 3 0 7T6 7',ink,2.1);break
    case 'Boo': circle(0,6,3.7,ink);break
    case 'Goofy':
      path('M-7 3H7Q0 15 -7 3',ink)
      path('M-2 6H4V9Q1 14 -2 9Z','#ff4e79')
      break
    default: path('M-6 3Q0 5 6 3C6 12 -6 12 -6 3',ink)
  }
  c.beginPath()
  c.arc(0,0,radius,0,2*Math.PI)
  c.strokeStyle=ink
  c.lineWidth=2.5
  c.stroke()
  c.restore()
}
