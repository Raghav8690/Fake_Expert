import { useId, useRef } from 'react'
import type { ReactNode } from 'react'

export function GameDialog({title, trigger, triggerClass, children, onOpen}:{
  title:string; trigger:ReactNode; triggerClass:string; children:ReactNode; onOpen?:()=>void
}) {
  const dialog=useRef<HTMLDialogElement>(null)
  const titleId=useId()
  return <>
    <button type="button" className={triggerClass} aria-haspopup="dialog"
      onClick={()=>{onOpen?.();dialog.current?.showModal()}}>{trigger}</button>
    <dialog ref={dialog} className="game-dialog" aria-labelledby={titleId} data-lenis-prevent>
      <div className="dialog-heading"><h2 id={titleId}>{title}</h2>
        <button type="button" className="alt" onClick={()=>dialog.current?.close()}>Done</button>
      </div>
      <div className="dialog-body">{children}</div>
    </dialog>
  </>
}
