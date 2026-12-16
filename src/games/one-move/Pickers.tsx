import {useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {boards} from './boards.ts'
import {drawFace,faces} from './faces.ts'
import {unlocked,type Progress} from './progress.ts'

function Sheet({title,close,children}:{title:string;close:()=>void;children:ReactNode}) {
  const ref=useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    const dialog=ref.current!
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  return <dialog ref={ref} aria-label={title} onCancel={close}>
    <div className="dialog-heading">
      <h2>{title}</h2>
      <button aria-label="Close" onClick={close}>×</button>
    </div>
    {children}
  </dialog>
}

export function Portrait({face}:{face:number}) {
  const ref=useRef<HTMLCanvasElement>(null)
  useLayoutEffect(()=>{
    const c=ref.current!.getContext('2d')!
    c.setTransform(3,0,0,3,54,54)
    c.clearRect(-18,-18,36,36)
    drawFace(c,face)
  },[face])
  return <canvas aria-hidden="true" width="108" height="108" ref={ref}/>
}

export function Faces({current,select,close}:{current:number;select:(i:number)=>void;close:()=>void}) {
  return <Sheet title="Pick a face" close={close}>
    <div className="faces">
      {faces.map(({name},i)=><button key={name} aria-pressed={i===current} onClick={()=>select(i)}>
        <Portrait face={i}/>{name}
      </button>)}
    </div>
    <p>Same size, same bounce. Pick your mood.</p>
  </Sheet>
}

export function Levels({current,progress,choose,close}:{
  current:number;progress:Progress;choose:(index:number)=>void;close:()=>void
}) {
  return <Sheet title="Levels" close={close}>
    <p>Clear a level or use Skip to open the next one.</p>
    <div className="levels">
      {boards.map((board,i)=><button key={board.name} disabled={i>unlocked(progress)}
        aria-current={i===current?'step':undefined} onClick={()=>i===current?close():choose(i)}>
        <span>{i+1}. {board.name}</span>
        <small>{progress[i]??(i===current?'Playing':i>unlocked(progress)?'Locked':'Open')}</small>
      </button>)}
    </div>
  </Sheet>
}

const gameUrl=location.origin+'/games/one-move/'
async function copyLink() {
  try {
    await navigator.clipboard.writeText(gameUrl)
    return 'Game link copied!'
  } catch {
    return 'Select the link to copy it manually.'
  }
}

export function Skip({level,advance}:{level:number;advance:()=>void}) {
  const [visible,setVisible]=useState(false)
  const [status,setStatus]=useState('')
  const [fallback,setFallback]=useState(false)
  const [openedWhatsApp,setOpenedWhatsApp]=useState(false)
  const nativeShare=typeof navigator.share==='function' && !fallback
  function copy() {
    setStatus('Copying game link…')
    void copyLink().then(setStatus)
  }
  function open() {
    setVisible(true)
    setFallback(false)
    setOpenedWhatsApp(false)
    copy()
  }
  const text='Play One Move on PlayRoom! Can you beat my chain reaction?'
  const whatsAppUrl='https://wa.me/?text='+encodeURIComponent(text+'\n'+gameUrl)
  async function share() {
    try {
      await navigator.share({title:'One Move · PlayRoom',url:gameUrl,text})
      advance()
    } catch(error) {
      if(error instanceof Error && error.name==='AbortError') return
      setFallback(true)
      setStatus('Try WhatsApp or copy the game link.')
    }
  }
  return <>
    <button className="skip" onClick={open} aria-haspopup="dialog">Skip</button>
    {visible && <Sheet title={'Skip level '+level+'?'} close={()=>setVisible(false)}>
      <div className="invite">
        <img alt="" src="/one-move.svg"/>
        <p>Invite a friend or skip without sharing. You can come back and clear this level later.</p>
        <div className="link">
          <input aria-label="Game link" readOnly value={gameUrl} onFocus={e=>e.currentTarget.select()}/>
          <button onClick={copy}>Copy</button>
        </div>
        <p role="status">{status}</p>
        <a className="whatsapp" href={whatsAppUrl} target="_blank" rel="noopener noreferrer"
          onClick={()=>setOpenedWhatsApp(true)}>
          <svg aria-hidden="true" viewBox="0 0 32 32" width="28" height="28" fill="white">
            <path d="M4.3 28 6 21.9A12.1 12.1 0 1 1 10.3 26.4Z" fill="none" stroke="white" strokeWidth="2.3"/>
            <path d="M11.1 9.1q.4-.5 1-.5h1q.6 0 .9.8l1.3 3.1q.2.6-.2 1.1l-1.1 1.3q-.3.3 0 .8a11 11 0 0 0 4.6 4q.5.2.8-.2l1.4-1.7q.3-.4.9-.2l3.1 1.5q.5.2.4.9c-.2 2.6-2.8 3.9-5.1 3.2-4.7-1.4-8-4.4-10.1-8.5-1-2-.7-4 .9-5.6Z" transform="translate(-1)"/>
          </svg>
          Share on WhatsApp
        </a>
        {nativeShare && !openedWhatsApp && <button onClick={share}>Share game &amp; skip</button>}
        <button onClick={advance}>{openedWhatsApp?'Continue to level '+(level+1):'Skip without sharing'}</button>
      </div>
    </Sheet>}
  </>
}
