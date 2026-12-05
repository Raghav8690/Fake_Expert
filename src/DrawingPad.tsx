import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { maxCoordinates, maxStrokes, tools } from '../shared/drawing'
import type { Sketch, Stroke, Tool } from '../shared/drawing'

function Mark({stroke}:{stroke:Stroke}) {
  const {points:p,width,tool}=stroke
  const color=tool==='Eraser'?'#ffffff':stroke.color
  const [x,y,endX,endY]=p
  if(tool==='Pen' || tool==='Eraser') {
    if(p.length===2 || p.every((v,i)=>v===p[i%2]))return <circle cx={x} cy={y} r={width/2} fill={color}/>
    return <polyline points={p.join(' ')} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"/>
  }
  const left=Math.min(x,endX), top=Math.min(y,endY), w=Math.abs(endX-x), h=Math.abs(endY-y)
  const style={stroke:color,strokeWidth:width,fill:'none',strokeLinejoin:'round' as const}
  if(tool==='Rectangle')return <rect {...style} x={left} y={top} width={w} height={h}/>
  if(tool==='Ellipse')return <ellipse {...style} cx={left+w/2} cy={top+h/2} rx={w/2} ry={h/2}/>
  if(tool==='Triangle')return <polygon {...style} points={[[left+w/2,top],[left+w,top+h],[left,top+h]].join(' ')}/>
  return <line {...style} x1={x} y1={y} x2={endX} y2={endY} strokeLinecap="round"/>
}

function Marks({sketch}:{sketch?:Sketch}) {
  return <>{Object.entries(sketch || {}).map(([id,stroke])=><Mark key={id} stroke={stroke}/>)}</>
}
export function LiveSketch({name,sketch}:{name?:string;sketch?:Sketch}) {
  return <div className="sketch-preview"><h2>{name?name+' is drawing':'Live drawing'}</h2>
    {name?<svg viewBox="0 0 480 320" role="img" aria-label={'Live drawing by '+name}><Marks sketch={sketch}/></svg>:
      <p>Waiting for the first stroke…</p>}
  </div>
}

export function DrawingPad({own,enabled,onInk,onLock}:{own?:Sketch;enabled:boolean;
  onInk:(key:string,stroke:Stroke)=>void;onLock:()=>void}) {
  const [tool,setTool]=useState<Tool>('Pen')
  const [color,setColor]=useState('#34293c')
  const [width,setWidth]=useState(4)
  const [local,setLocal]=useState<{key:string;stroke:Stroke}|null>(null)
  const drag=useRef<{pointer:number;key:string;stroke:Stroke;last:number}|null>(null)
  const full=Object.keys(own || {}).length>=maxStrokes
  useEffect(()=>{if(!enabled){drag.current=null;setLocal(null)}},[enabled])
  function coords(e:PointerEvent<SVGSVGElement>) {
    const box=e.currentTarget.getBoundingClientRect()
    return [Math.round(Math.max(0,Math.min(1,(e.clientX-box.left)/box.width))*480),
      Math.round(Math.max(0,Math.min(1,(e.clientY-box.top)/box.height))*320)]
  }
  function down(e:PointerEvent<SVGSVGElement>) {
    if(!enabled || full || drag.current || e.button!==0)return
    e.currentTarget.setPointerCapture(e.pointerId)
    const pos=coords(e), key=crypto.randomUUID()
    const stroke={tool,color,width,points:tool==='Pen' || tool==='Eraser'?pos:[...pos,...pos]}
    drag.current={pointer:e.pointerId,key,stroke,last:Date.now()}
    setLocal({key,stroke});onInk(key,stroke)
  }
  function move(e:PointerEvent<SVGSVGElement>,finish=false) {
    const d=drag.current
    if(!enabled || !d || d.pointer!==e.pointerId)return
    const pos=coords(e)
    const old=d.stroke.points
    let points:number[]
    if(d.stroke.tool==='Pen' || d.stroke.tool==='Eraser'){
      if(old.at(-2)===pos[0] && old.at(-1)===pos[1])points=old
      else {
        const path=old.length>=maxCoordinates?old.filter((_,i)=>i%4<2):old
        points=[...path,...pos]
      }
    } else points=[old[0],old[1],...pos]
    d.stroke={...d.stroke,points}
    setLocal({key:d.key,stroke:d.stroke})
    if(finish || Date.now()-d.last>=125){d.last=Date.now();onInk(d.key,d.stroke)}
    if(finish)drag.current=null
  }
  return <div className="drawing-pad"><h2>Your drawing pad</h2>
    <div className="drawing-tools" role="group" aria-label="Drawing tools">{tools.map(t=>
      <button key={t} type="button" aria-pressed={tool===t} disabled={!enabled} onClick={()=>setTool(t)}>{t}</button>)}</div>
    <div className="ink-settings"><label>Colour <input type="color" value={color} disabled={!enabled} onChange={e=>setColor(e.target.value)}/></label>
      <label>Thickness · {width} <input type="range" min="1" max="24" value={width} disabled={!enabled} onChange={e=>setWidth(Number(e.target.value))}/></label></div>
    <svg className="sketch-surface" viewBox="0 0 480 320" aria-label="Your drawing canvas"
      onPointerDown={down} onPointerMove={e=>move(e)} onPointerUp={e=>move(e,true)}
      onPointerCancel={()=>{drag.current=null;setLocal(null)}}>
      <Marks sketch={local?{...own,[local.key]:local.stroke}:own}/>
    </svg>
    <div className="composer-actions"><small>{full?'Pad is full.':'Your strokes are visible to the room.'}</small>
      <button disabled={!enabled || !own || !Object.keys(own).length} onClick={onLock}>Lock drawing</button></div>
  </div>
}
