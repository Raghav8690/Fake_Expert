import { useRef, useState } from 'react'
import { Portrait } from './characters'

const stickers = [['😂','Funny'],['🤨','Side-eye'],['💀','Absurd'],['🚩','Red flag']] as const
export function useReactions() {
  const [selected,setSelected] = useState<Record<number,string>>({})
  const last = useRef(0)
  function react(player:number, sticker:string, deadline:number) {
    const now = Date.now()
    if (now >= deadline || now-last.current < 600) return
    last.current=now
    setSelected(current => ({...current,[player]:current[player]===sticker?'':sticker}))
  }
  return {selected,react,clear:()=>{setSelected({});last.current=0}}
}
export function Stickers({value,onChange,player}:{value:string,onChange:(s:string)=>void,player:string}) {
  return <div className="stickers" role="group" aria-label={'React to '+player}>{stickers.map(([icon,label])=>
    <button key={icon} type="button" aria-label={label+' reaction to '+player} aria-pressed={value===icon} onClick={()=>onChange(icon)}>
      <span className="reaction-art" aria-hidden="true"><Portrait id={icon==='😂'?'uncle':icon==='💀'?'pappu':'chintu'} mood={icon==='😂'?'happy':icon==='💀'?'shocked':'suspicious'}/><i>{icon}</i></span>{value===icon && <small>1</small>}
    </button>)}</div>
}
