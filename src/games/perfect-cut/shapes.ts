import type {Point} from './rules.ts'

// Keep this order stable for shared v1 challenges.
const outlines: [string,string][] = [
  ['Star','50,0 65,33 100,38 74,63 81,100 50,82 19,100 26,63 0,38 35,33'],
  ['Pizza','0,10 21,2 46,0 74,5 100,16 42,100'],
  ['Lightning','40,0 92,0 59,39 100,39 15,100 38,57 0,57'],
  ['Letter T','0,0 100,0 100,28 65,28 65,100 35,100 35,28 0,28'],
  ['Crown','0,16 27,46 46,0 73,45 100,12 88,90 12,90'],
  ['Heart','50,100 6,55 0,34 5,13 21,2 37,4 50,18 63,4 79,2 95,13 100,34 94,55'],
  ['Step by step','0,66 30,66 30,34 63,34 63,0 100,0 100,100 0,100'],
  ['Arrow','0,28 55,28 55,0 100,50 55,100 55,72 0,72'],
  ['Letter U','0,0 26,0 26,72 74,72 74,0 100,0 100,100 0,100'],
  ['Ice pop','15,26 24,9 40,0 61,0 79,10 85,26 85,72 59,72 59,100 41,100 41,72 15,72'],
  ['Kite','50,0 98,36 50,100 2,36'],
  ['Sailboat','0,67 43,67 43,0 94,57 52,57 52,67 100,67 80,95 17,95'],
  ['Cross','32,0 68,0 68,32 100,32 100,68 68,68 68,100 32,100 32,68 0,68 0,32 32,32'],
  ['Cookie bite','50,0 62,2 59,18 72,28 70,41 88,49 100,46 96,71 78,92 50,100 22,92 4,71 0,43 13,17 32,4'],
  ['Letter F','0,0 91,0 91,24 32,24 32,43 77,43 77,66 32,66 32,100 0,100'],
  ['Cat','4,0 30,21 70,21 96,0 100,59 90,82 66,97 34,97 10,82 0,59'],
  ['Crystal','0,29 24,0 78,0 100,29 50,100'],
  ['Mushroom','0,60 4,35 19,14 42,3 65,5 85,17 98,41 100,60 65,60 74,98 26,98 35,60'],
  ['Letter E','0,0 92,0 92,22 30,22 30,39 73,39 73,61 30,61 30,78 100,78 100,100 0,100'],
  ['Boot','7,0 53,0 56,56 88,63 100,76 100,100 7,100'],
  ['Gem','24,0 77,0 100,50 75,100 24,100 0,50'],
  ['Cake','0,40 83,0 100,25 100,88 0,100'],
  ['Bow tie','0,8 50,37 100,8 100,92 50,63 0,92'],
  ['Fir tree','50,0 82,35 69,35 92,60 75,60 100,83 60,83 60,100 40,100 40,83 0,83 25,60 8,60 31,35 18,35'],
  ['Letter L','0,0 33,0 33,72 100,72 100,100 0,100'],
  ['Paper plane','0,38 100,0 69,94 43,67 24,86 28,51'],
  ['Fish','0,51 24,20 51,15 79,37 100,15 100,85 79,63 51,87 24,80'],
  ['Shield','0,0 100,0 94,62 75,85 50,100 25,85 6,62'],
  ['Cactus','0,23 19,23 19,46 36,46 36,0 62,0 62,34 81,34 81,13 100,13 100,54 62,54 62,100 36,100 36,66 0,66'],
  ['Crescent','80,4 51,0 22,12 4,39 5,66 24,91 52,100 85,92 60,85 42,64 41,37 55,16']
]
export const shapes=outlines.map(([name,data],i)=>({
  name, color:['#ffcd47','#ff886f','#b997ff','#65d9fc','#ff94c0'][i%5],
  points:data.split(' ').map(pair=>pair.split(',').map(v=>70+Number(v)*2.6) as Point)
}))

export type Shape = typeof shapes[number]

// Tilt daily pieces but leave enough space around every edge for a thumb.
function tilt(shape:Shape,angle:number):Shape {
  const c=Math.cos(angle), s=Math.sin(angle)
  const rotated=shape.points.map(([x,y])=>[(x-200)*c-(y-200)*s,(x-200)*s+(y-200)*c])
  const scale=136/Math.max(...rotated.flat().map(Math.abs))
  return {...shape,points:rotated.map(([x,y])=>[200+x*scale,200+y*scale])}
}

export function deal(seed:number,single:boolean) {
  if(single) return [shapes[seed%shapes.length]]
  const pool=[...shapes]
  // Mix the entire date before selecting the first shape of consecutive days.
  function random() {
    seed=(seed+0x6d2b79f5)>>>0
    let t=Math.imul(seed^(seed>>>15),seed|1)
    t^=t+Math.imul(t^(t>>>7),t|61)
    return ((t^(t>>>14))>>>0)/4294967296
  }
  return Array.from({length:5},()=>{
    const [shape]=pool.splice(Math.floor(random()*pool.length),1)
    return tilt(shape,(random()-.5)*Math.PI)
  })
}
