import {GameDialog} from '../../GameDialog'
import {avatars, displayName} from './storage.ts'
import {seconds} from './challenge.ts'
import type {Session} from './scene.ts'
import {Icon} from './icons.tsx'

function Editor({session:s}:{session:Session}) {
  return <div className="editor">
    <label>Username
      <input value={s.profile.name} placeholder="Player" maxLength={16} autoComplete="off" spellCheck={false}
        onChange={e=>s.customize({...s.profile,name:e.target.value})}
        onKeyDown={e=>{if(e.key==='Enter') e.currentTarget.blur()}}/>
    </label>
    <fieldset>
      <legend>Choose your emoji</legend>
      <div className="avatars">
        {avatars.map(([avatar,name]) => <button key={avatar} aria-label={name} aria-pressed={avatar===s.profile.avatar}
          onClick={()=>s.customize({...s.profile,avatar})}>{avatar}</button>)}
      </div>
    </fieldset>
    <small>Saved on this device. Your username stays private.</small>
  </div>
}

export function Player({session:s}:{session:Session}) {
  const ready = s.mode==='ready'
  return <div className="player">
    {ready && <div className="wide-editor"><Editor session={s}/></div>}
    <div className="player-row">
      {ready ? <GameDialog triggerClass="edit-player" title="Edit player" trigger={<>
        <span className="face">{s.profile.avatar}</span><span className="name">{displayName(s.profile)}</span><span className="sr-only">Edit player</span><Icon name="edit"/>
      </>}><Editor session={s}/></GameDialog>
        : <b className="current"><span className="face">{s.profile.avatar}</span><span className="name">{displayName(s.profile)}</span></b>}
      <GameDialog triggerClass="best" title="Personal best" onOpen={()=>s.pause()} trigger={<>
        <Icon name="trophy"/>Best {seconds(s.records.best.ticks)} s
      </>}>
        <p>{seconds(s.records.best.ticks)} s · {s.records.best.points} pts</p>
        <p>Most points in a run · {s.records.points}</p>
        <button onClick={()=>s.resetRecords()}>Reset records</button>
      </GameDialog>
    </div>
  </div>
}
