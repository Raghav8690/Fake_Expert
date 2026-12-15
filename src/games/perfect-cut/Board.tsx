import {useEffect, useLayoutEffect, useRef, useState} from 'react'
import type {KeyboardEvent, PointerEvent} from 'react'
import {cut,type Cut,type Point} from './rules.ts'
import type {Shape} from './shapes.ts'
import {paint,drawLine} from './paint.ts'

type Stroke={start:Point,end:Point}
function position(e:PointerEvent<HTMLCanvasElement>):Point {
  const rect=e.currentTarget.getBoundingClientRect()
  return [400*(e.clientX-rect.left)/rect.width,400*(e.clientY-rect.top)/rect.height]
}

export function Board({shape,result,onCut,onMiss}:{
  shape:Shape; result?:Cut; onCut:(value:Cut)=>void; onMiss:()=>void
}) {
  const canvas=useRef<HTMLCanvasElement>(null)
  const drag=useRef<{id:number,start:Point}>()
  const [stroke,setStroke]=useState<Stroke>()
  const keys=useRef({angle:0,offset:0})

  function cancel() {
    drag.current=undefined
    setStroke(undefined)
    keys.current={angle:0,offset:0}
  }
  useEffect(()=>{
    // Keep the browser from treating the next button tap as a swipe interruption.
    // React's delegated touchstart listener is passive.
    const surface=canvas.current!
    const captureTouch=(event:TouchEvent)=>{if(event.cancelable) event.preventDefault()}
    surface.addEventListener('touchstart',captureTouch,{passive:false})
    window.addEventListener('blur',cancel)
    window.addEventListener('resize',cancel)
    document.addEventListener('visibilitychange',cancel)
    return ()=>{
      surface.removeEventListener('touchstart',captureTouch)
      window.removeEventListener('blur',cancel)
      window.removeEventListener('resize',cancel)
      document.removeEventListener('visibilitychange',cancel)
    }
  },[])
  useLayoutEffect(()=>{
    const c=canvas.current!.getContext('2d')!
    const animate=result && !matchMedia('(prefers-reduced-motion: reduce)').matches
    const start=performance.now()
    let frame=0
    function render() {
      const t=animate?Math.min(1,(performance.now()-start)/430):1
      c.setTransform(2.5,0,0,2.5,0,0)
      c.clearRect(0,0,400,400)
      paint(c,shape,result,1-Math.pow(1-t,3)*Math.cos(t*7))
      if(stroke && !result) drawLine(c,stroke.start,stroke.end)
      if(t<1) frame=requestAnimationFrame(render)
    }
    render()
    return ()=>cancelAnimationFrame(frame)
  },[shape,result,stroke])

  function submit({start,end}:Stroke) {
    cancel()
    const value=cut(shape.points,start,end)
    if(value) onCut(value)
    else onMiss()
  }
  function keyboard(e:KeyboardEvent) {
    if(result || drag.current) return
    if(e.key==='Escape') return cancel()
    if(stroke && (e.key==='Enter' || e.key===' ')) {
      e.preventDefault()
      return submit(stroke)
    }
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault()
    const k=keys.current
    const step=e.shiftKey?1:5
    if(e.key==='ArrowLeft' || e.key==='ArrowRight') {
      k.angle+=(e.key==='ArrowLeft'?-1:1)*step*Math.PI/180
    } else {
      k.offset=Math.max(-165,Math.min(165,k.offset+(e.key==='ArrowUp'?-step:step)))
    }
    const x=Math.cos(k.angle), y=Math.sin(k.angle)
    function end(d:number):Point {
      return [200-y*k.offset+x*d,200+x*k.offset+y*d]
    }
    setStroke({start:end(-300),end:end(300)})
  }
  return <div className="board">
    <canvas aria-label={shape.name+'. Drag across the shape. Arrow keys aim, Enter cuts.'}
      ref={canvas} tabIndex={result?-1:0} width="1000" height="1000"
      onKeyDown={keyboard} onBlur={cancel} onContextMenu={e=>e.preventDefault()}
      onPointerDown={e=>{
        if(result || drag.current || e.button!==0 || !e.isPrimary) return
        e.currentTarget.setPointerCapture(e.pointerId)
        const start=position(e)
        drag.current={id:e.pointerId,start}
        setStroke({start,end:start})
      }}
      onPointerMove={e=>{
        if(drag.current?.id===e.pointerId) setStroke({start:drag.current.start,end:position(e)})
      }}
      onPointerUp={e=>{
        if(drag.current?.id===e.pointerId) submit({start:drag.current.start,end:position(e)})
      }}
      onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId) cancel()}}
      onPointerCancel={e=>{if(drag.current?.id===e.pointerId) cancel()}}
    />
    {!stroke && <span className="shape-name">{shape.name}</span>}
    <div className="corners" aria-hidden="true"><i/><i/><i/><i/></div>
  </div>
}
