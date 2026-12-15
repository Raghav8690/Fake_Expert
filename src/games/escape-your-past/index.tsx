import {useEffect, useReducer, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {GameDialog} from '../../GameDialog'
import {compare, seconds} from './challenge.ts'
import {Session} from './scene.ts'
import {scoreImage, shareText} from './share.ts'
import {CAP, ghostSpeed, LOOP} from './tracks.ts'
import {displayName} from './storage.ts'
import {Instructions, Pickups} from './guide.tsx'
import {Icon} from './icons.tsx'
import {Player} from './player.tsx'
import '@fontsource/archivo-black/latin.css'
import '@fontsource-variable/nunito'
import './game.css'

function Results({session:s}:{session:Session}) {
  const [image,setImage] = useState<{file:File, url:string}>()
  const [message,setMessage] = useState('')
  const {target,seed} = s.challenge
  const data = shareText(seed,s.frame)
  const difference = target && compare(s.run,target)
  useEffect(() => {
    let url = '', live = true
    scoreImage(seed,s.frames,s.profile.avatar).then(file => {
      if (!live || !file) return
      url = URL.createObjectURL(file)
      setImage({file,url})
    }).catch(()=> setMessage('Image unavailable. You can still copy the link.'))
    return () => { live = false; if (url) URL.revokeObjectURL(url) }
  },[seed,s.frames,s.profile.avatar])

  async function copy() {
    try {
      await navigator.clipboard.writeText(data.url)
      setMessage('Challenge link copied.')
    } catch { setMessage(data.url) }
  }
  async function share() {
    if (!navigator.share) return copy()
    try {
      const files = image && [image.file]
      if (files && navigator.canShare?.({...data,files})) await navigator.share({...data,files})
      else await navigator.share(data)
    } catch (error) {
      if ((error as Error).name !== 'AbortError') await copy()
    }
  }

  return <>
    <div className="loser"><span>{s.profile.avatar}</span> {displayName(s.profile)}</div>
    <h2>Caught by your past!</h2>
    <strong className="result">{seconds(s.run.ticks)} s</strong>
    <p>That was your move at {seconds(s.run.killer!)} s.</p>
    <p>{s.record ? 'New personal best! ' : ''}Previous best {seconds(s.previous.best.ticks)} s.</p>
    {difference !== undefined && <b className="highlight">{difference > 0 ? 'Challenge won!' : difference < 0 ? 'Your friend won this time.' : 'It’s a draw.'}</b>}
    <button autoFocus className="primary" onClick={()=>s.retry()}>Try again</button>
    <button onClick={()=>s.watch()}><Icon name="next"/>Watch last 5 s</button>
    <button onClick={share}>Challenge a friend</button>
    <div className="links">
      <button onClick={copy}>Copy link</button>
      {image && <a href={image.url} download={image.file.name}>Save image</a>}
      <button onClick={()=>s.retry(true)}>New arena</button>
    </div>
    <output>{message}</output>
  </>
}

function Effects({session:s}:{session:Session}) {
  const f = s.frame
  const warning = f.warnings.length>0
  const target = s.challenge.target
  return <div className="effects">
    {f.vanish>0 && <b className="vanish"><Icon name="vanish"/>Invisible {Math.ceil(f.vanish/6)/10} s</b>}
    {f.rush>0 && <b className="rush"><Icon name="rush"/>Rush {Math.ceil(f.rush/6)/10} s</b>}
    {!f.vanish && !f.rush && (s.mode==='ready'
      ? s.challenge.notice || (target ? 'Friend’s target · '+seconds(target.ticks)+' s · '+target.points+' pts' : 'Grab diamonds. Dodge your ghosts.')
      : warning ? <b className="warning">Avoid the dashed circles!</b>
      : f.ghosts.length ? <><Icon name="speed"/>Ghost speed {ghostSpeed(f.ghosts.length)}%</> : 'Your first ghost appears at 10 s')}
  </div>
}

function Game() {
  const [s] = useState(()=>new Session())
  const [,update] = useReducer(n=>n+1,0)
  const board = useRef<HTMLDivElement>(null), stick = useRef<HTMLDivElement>(null)
  useEffect(()=>{
    s.refresh = update
    return s.mount(board.current!,stick.current!)
  },[s])
  const {mode,frame:f} = s
  const remaining = LOOP-f.tick%LOOP
  const playing = mode==='playing', ready = mode==='ready'
  return <>
    <header>
      <a href="/" aria-label="All games"><Icon name="back"/><span>All games</span></a>
      <h1><Icon name="ghost"/>Escape Your <em>Past</em></h1>
      <button aria-label={s.sound?'Sound on':'Sound off'} aria-pressed={s.sound} onClick={()=>s.toggleSound()}>
        <Icon name={s.sound?'sound':'mute'}/><span>Sound {s.sound?'on':'off'}</span>
      </button>
    </header>
    <main className={mode}>
      <div className="arena">
        <div className="stats">
          <div><span><Icon name="time"/>Time</span><b>{seconds(f.tick)} s</b></div>
          <div><span><Icon name="diamond"/>Points</span><b>{f.points}</b></div>
          <div><span><Icon name="ghost"/>Ghosts</span><b>{f.ghosts.length} / {CAP}</b></div>
          <div className={remaining<=60?'warning':''}><span><Icon name="next"/>Next <i>ghost</i></span><b>{Math.ceil(remaining/6)/10} s</b></div>
        </div>
        <div className="meter"><i style={{width:(100*remaining/LOOP)+'%'}}/></div>
        <div className="stage">
          <div ref={board} className="canvas" role="img" aria-label="Arena. Move your emoji to collect mint diamonds, blue invisibility eyes and yellow lightning bolts. Avoid purple ghosts."/>
          {mode==='paused' && <div className="overlay"><h2>Paused</h2>
            <button className="primary" autoFocus onClick={()=>s.resume()}><Icon name="play"/>Resume</button>
            <button onClick={()=>s.retry()}>Restart</button>
          </div>}
          {mode==='countdown' && <div className="overlay"><strong className="result">{s.countdown}</strong></div>}
          {mode==='replay' && <div className="replay-label">Replay · {seconds(f.tick)} s</div>}
        </div>
      </div>
      <Effects session={s}/>
      <aside>
        <div ref={stick} className="joystick" hidden={!playing && !ready} aria-label="Drag to move">
          <i/><span>Drag to move</span>
        </div>
        {mode==='over' ? <div className="panel results"><Results session={s}/></div> : mode==='replay' ?
          <div className="panel results">
            <h2>Last 5 seconds</h2>
            <p>The red ghost is your move at {seconds(s.run.killer!)} s.</p>
            <button className="primary" onClick={()=>s.finishReplay()}>Stop replay</button>
          </div> : <>
          <div className="panel controls">
            <Player session={s}/>
            <div className="actions">
              {ready && <button className="primary" onClick={()=>s.start()}><Icon name="play"/>Play</button>}
              {playing && <button className="primary" onClick={()=>s.pause()}><Icon name="pause"/>Pause</button>}
              <GameDialog triggerClass="help" title="How to play" trigger={<><Icon name="help"/>How to play</>} onOpen={()=>s.pause()}>
                <Instructions/>
              </GameDialog>
            </div>
          </div>
          <section className="panel guide">
            <h2>On the grid</h2>
            <Pickups/>
          </section>
          <div className="foot">
            <span>Move with WASD or arrows</span>
            {ready && <button onClick={()=>s.retry(true)}><Icon name="shuffle"/>New arena</button>}
          </div>
        </>}
      </aside>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<Game/>)
