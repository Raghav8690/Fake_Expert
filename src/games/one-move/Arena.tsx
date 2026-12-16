import {useEffect,useLayoutEffect,useRef,type PointerEvent} from 'react'
import {aimAt,wrap,WIDTH,HEIGHT,STEP,type Round,type Point} from './round.ts'
import {paint} from './paint.ts'
import {sound} from './device.ts'

type Props={
  round:Round
  angle:number
  aim:(angle:number)=>void
  launch:(angle:number)=>void
  update:()=>void
  finish:()=>void
  muted:boolean
  face:number
}

export function Arena({round,angle,aim,launch,update,finish,muted,face}:Props) {
  const canvas=useRef<HTMLCanvasElement>(null)
  const drag=useRef<number>()
  const started=round.started
  const callbacks=useRef({finish,muted,face})
  useLayoutEffect(()=>{ callbacks.current={finish,muted,face} })

  useLayoutEffect(()=>{
    if(!started) paint(canvas.current!.getContext('2d')!,round,angle,[],true,face)
  },[round,started,angle,face])

  useEffect(()=>{
    if(!started) return
    const c=canvas.current!.getContext('2d')!
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
    let last=performance.now(),elapsed=0,frame=0,settled=0
    const trail:Point[]=[]
    const animate=(now:number)=>{
      const dt=Math.min(now-last,100)
      last=now
      if(document.hidden || document.querySelector('dialog[open]')) {
        frame=requestAnimationFrame(animate)
        return
      }
      // Keep the final board in view before covering it with the score.
      if(round.finished) {
        settled+=dt
        if(settled>=850) callbacks.current.finish()
        else frame=requestAnimationFrame(animate)
        return
      }
      const hits=round.hits.length,combo=round.combo,second=Math.floor(round.tick/120)
      const slow=!reduce && round.slowing
      elapsed+=dt*(slow ? .52 : 1)
      while(elapsed>=STEP && !round.finished) {
        round.step()
        if(!reduce && round.tick%2===0) {
          trail.push({...round.marble.body.position})
          if(trail.length>12) trail.shift()
        }
        elapsed-=STEP
      }
      paint(c,round,angle,trail,reduce,callbacks.current.face)
      if(hits!==round.hits.length && !callbacks.current.muted) {
        sound(round.hits.slice(hits).some(hit=>hit.bonus)?'star':'hit',round.combo)
      }
      if(round.finished || hits!==round.hits.length || combo!==round.combo || second!==Math.floor(round.tick/120)) update()
      frame=requestAnimationFrame(animate)
    }
    frame=requestAnimationFrame(animate)
    return ()=>cancelAnimationFrame(frame)
  },[round,started,angle,update])

  function direction(e:PointerEvent<HTMLCanvasElement>) {
    const b=e.currentTarget.getBoundingClientRect()
    return aimAt((e.clientX-b.left)*WIDTH/b.width,(e.clientY-b.top)*HEIGHT/b.height)
  }
  function cancel(e:PointerEvent<HTMLCanvasElement>) {
    if(drag.current===e.pointerId) drag.current=undefined
  }
  return <canvas ref={canvas} width={WIDTH*2} height={HEIGHT*2}
    aria-label="Marble launcher" aria-describedby="controls" tabIndex={0}
    onPointerDown={e=>{
      if(round.started || e.button!==0 || drag.current!==undefined) return
      e.currentTarget.focus({preventScroll:true})
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current=e.pointerId
      aim(direction(e))
    }}
    onPointerMove={e=>{
      if(!round.started && drag.current===e.pointerId) aim(direction(e))
    }}
    onPointerUp={e=>{
      if(round.started || drag.current!==e.pointerId) return
      drag.current=undefined
      launch(direction(e))
    }}
    onPointerCancel={cancel} onLostPointerCapture={cancel}
    onKeyDown={e=>{
      if(round.started || drag.current!==undefined) return
      if(e.key==='ArrowLeft' || e.key==='ArrowRight') {
        e.preventDefault()
        aim(wrap(angle+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?10:1)))
      }
      if(e.key===' ' || e.key==='Enter') {
        e.preventDefault()
        launch(angle)
      }
    }}>Drag to aim and release to launch. Use the left and right arrow keys and Space to play with a keyboard.</canvas>
}
