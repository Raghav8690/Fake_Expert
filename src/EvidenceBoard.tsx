import { useEffect, useRef, type PointerEvent } from 'react'
import { Portrait } from './characters'
import './home-motion.css'

// The same scene is painted inside the lens so the glass magnifies the artwork beneath it.
function EvidenceScene({ note }: { note: string }) {
  return <div className="evidence-scene" aria-hidden="true">
    <svg className="evidence-thread" viewBox="0 0 100 100" preserveAspectRatio="none">
      <path pathLength="1" d="M-3 78 L8 64 L34 19 L67 29 L91 13 L104 23" />
      <g><circle cx="8" cy="64" r=".85"/><circle cx="91" cy="13" r=".85"/></g>
    </svg>
    <div className="pin-photo second"><Portrait id="bunty" mood="happy"/><b>Bunty</b></div>
    <div className="pin-photo first"><Portrait id="chintu" mood="suspicious"/><b>Detective Chintu</b></div>
    <span className="board-note">{note}</span>
  </div>
}

type BoardProps = { note: string; paused: boolean; onToggleMotion: () => void }

export function EvidenceBoard({ note, paused, onToggleMotion }: BoardProps) {
  const releaseTimer = useRef<number>()
  useEffect(() => () => window.clearTimeout(releaseTimer.current), [])

  function inspectPoint(event: PointerEvent<HTMLDivElement>) {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const board = event.currentTarget
    if (event.target instanceof Element && event.target.closest('button')) return
    const bounds = board.getBoundingClientRect()
    board.style.setProperty('--pointer-x', `${100 * (event.clientX - bounds.left) / bounds.width}%`)
    board.style.setProperty('--pointer-y', `${100 * (event.clientY - bounds.top) / bounds.height}%`)
    board.dataset.inspecting = 'true'
    window.clearTimeout(releaseTimer.current)
    releaseTimer.current = window.setTimeout(() => { delete board.dataset.inspecting }, 1200)
  }

  return <div className="board"
    onPointerMove={event => { if (event.pointerType === 'mouse') inspectPoint(event) }}
    onPointerDown={inspectPoint}
    onPointerLeave={event => {
      if (event.pointerType === 'mouse') {
        window.clearTimeout(releaseTimer.current)
        delete event.currentTarget.dataset.inspecting
      }
    }}>
    <EvidenceScene note={note}/>
    <div className="lens-view"><EvidenceScene note={note}/></div>
    <div className="lens-frame"><i/></div>
    <button type="button" className="motion-toggle" onClick={onToggleMotion}
      aria-label={paused ? 'Play home animation' : 'Pause home animation'} title={paused ? 'Play animation' : 'Pause animation'}>
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
        <path fill="currentColor" d={paused ? 'M5 3 16 10 5 17Z' : 'M4 3h4v14H4zM12 3h4v14h-4z'}/>
      </svg>
    </button>
  </div>
}
