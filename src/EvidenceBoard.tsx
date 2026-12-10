import type { PointerEvent } from 'react'
import { Portrait } from './characters'
import './home-motion.css'

// The same scene is painted inside the lens so the glass magnifies the artwork beneath it.
function EvidenceScene() {
  return <div className="evidence-scene">
    <svg className="evidence-thread" viewBox="0 0 100 100" preserveAspectRatio="none">
      <path pathLength="1" d="M-3 78 L8 64 L34 19 L67 29 L91 13 L104 23" />
      <g><circle cx="8" cy="64" r=".85"/><circle cx="91" cy="13" r=".85"/></g>
    </svg>
    <div className="pin-photo second"><Portrait id="bunty" mood="happy"/><b>Bunty</b></div>
    <div className="pin-photo first"><Portrait id="chintu" mood="suspicious"/><b>Detective Chintu</b></div>
  </div>
}

function inspectPoint(event: PointerEvent<HTMLDivElement>) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const board = event.currentTarget
  const bounds = board.getBoundingClientRect()
  const x = (event.clientX - bounds.left) / bounds.width
  const y = (event.clientY - bounds.top) / bounds.height
  board.dataset.inspecting = 'true'
  board.style.setProperty('--lens-x', `${100 * x}%`)
  board.style.setProperty('--lens-y', `${100 * y}%`)
}

export function EvidenceBoard({ note }: { note: string }) {
  return <div className="board" aria-hidden="true"
    onPointerMove={event => { if (event.pointerType === 'mouse') inspectPoint(event) }}
    onPointerDown={inspectPoint}
    onPointerLeave={event => {
      if (event.pointerType === 'mouse') {
        event.currentTarget.style.removeProperty('--lens-x')
        event.currentTarget.style.removeProperty('--lens-y')
      }
    }}>
    <EvidenceScene/>
    <div className="lens-view"><EvidenceScene/></div>
    <div className="lens-frame"><i/></div>
    <span className="board-note">{note}</span>
  </div>
}
