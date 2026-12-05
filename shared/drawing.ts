export const tools = ['Pen','Eraser','Line','Rectangle','Ellipse','Triangle'] as const
export type Tool = typeof tools[number]
export type Stroke = { tool:Tool; color:string; width:number; points:number[] }
export type Sketch = Record<string,Stroke>
export type LiveDrawing = {turn:number; artist:string; sketches:Record<string,Sketch>}
export const maxStrokes = 96
export const maxCoordinates = 192

export function validStroke(stroke:Stroke) {
  if(!stroke || !tools.includes(stroke.tool) || typeof stroke.color!=='string' || !/^#[0-9a-f]{6}$/i.test(stroke.color) ||
    !Number.isInteger(stroke.width) || stroke.width<1 || stroke.width>24 || !Array.isArray(stroke.points))return false
  const p=stroke.points
  return p.length>=2 && p.length%2===0 && p.length<=maxCoordinates &&
    (stroke.tool==='Pen' || stroke.tool==='Eraser' || p.length===4) &&
    p.every((v,i)=>Number.isInteger(v) && v>=0 && v<=(i%2?320:480))
}
