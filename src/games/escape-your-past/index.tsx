import {useEffect, useReducer, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {GameDialog} from '../../GameDialog'
import {compare, seconds} from './challenge.ts'
import {Session} from './scene.ts'
import {scoreImage, shareText} from './share.ts'
import {LOOP} from './tracks.ts'
import '@fontsource/archivo-black/latin.css'
import '@fontsource-variable/nunito'
import './game.css'

function Instructions() {
  return <ol className="instructions">
    <li><b>Move the yellow face.</b> Use WASD, arrow keys or drag the joystick. The walls are safe.</li>
    <li><b>Collect mint diamonds.</b> Each is worth 10 points. Leave room for your next lap.</li>
    <li><b>Dodge your ghosts.</b> Every 10 seconds, a ghost repeats your last route. Dashed circles mark where the ghosts will start. Touch a ghost and the run ends.</li>
    <li><b>Last longer.</b> Up to six ghosts can chase you. Survival time wins a challenge. Points break ties.</li>
  </ol>
}

function Results({session:s}:{session:Session}) {
  const [image,setImage] = useState<{file:File, url:string}>()
  const [message,setMessage] = useState('')
  const {target,seed} = s.challenge
  const data = shareText(seed,s.frame)
  const difference = target && compare(s.run,target)
  useEffect(() => {
    let url = '', live = true
    scoreImage(seed,s.frames).then(file => {
      if (!live || !file) return
      url = URL.createObjectURL(file)
      setImage({file,url})
    }).catch(()=> setMessage('Image unavailable. You can still copy the link.'))
    return () => { live = false; if (url) URL.revokeObjectURL(url) }
  },[seed,s.frames])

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
    <h2>I lost to myself.</h2>
    <strong className="result">{seconds(s.run.ticks)} s</strong>
    <p>Caught by my move at {seconds(s.run.killer!)} s.</p>
    <p>{s.record ? 'New personal best! ' : ''}Previous best {seconds(s.previous.best.ticks)} s.</p>
    {difference !== undefined && <b className="highlight">{difference > 0 ? 'Challenge won!' : difference < 0 ? 'Your friend won this time.' : 'It’s a draw.'}</b>}
    <button autoFocus className="primary" onClick={()=>s.retry()}>Try again</button>
    <button onClick={()=>s.watch()}>Watch last 5 s</button>
    <button onClick={share}>Challenge a friend</button>
    <div className="links">
      <button onClick={copy}>Copy link</button>
      {image && <a href={image.url} download={image.file.name}>Save image</a>}
      <button onClick={()=>s.retry(true)}>New arena</button>
    </div>
    <output>{message}</output>
  </>
}

function Game() {
  const [s] = useState(()=>new Session())
  const [,update] = useReducer(n=>n+1,0)
  const board = useRef<HTMLDivElement>(null), stick = useRef<HTMLDivElement>(null)
  useEffect(()=>{
    s.refresh = update
    return s.mount(board.current!,stick.current!)
  },[s])
  const {mode,frame:f,challenge} = s
  const remaining = LOOP-f.tick%LOOP
  const playing = mode==='playing', ready = mode==='ready'
  return <>
    <header>
      <a href="/">← All games</a>
      <h1>Escape Your Past</h1>
      <button aria-pressed={s.sound} onClick={()=>s.toggleSound()}>Sound {s.sound?'on':'off'}</button>
    </header>
    <main>
      <div className="arena">
        <div className="stats">
          <div>Time<b>{seconds(f.tick)} s</b></div>
          <div>Points<b>{f.points}</b></div>
          <div>Ghosts<b>{f.ghosts.length} / 6</b></div>
          <div className={remaining<=60?'warning':''}>Next loop<b>{Math.ceil(remaining/6)/10} s</b></div>
        </div>
        <div className="stage">
          <div ref={board} className="canvas" role="img" aria-label="Arena. You are the yellow disc. Avoid purple ghosts and collect mint diamonds."/>
          {mode==='paused' && <div className="overlay"><h2>Paused</h2>
            <button className="primary" autoFocus onClick={()=>s.resume()}>Resume</button>
            <button onClick={()=>s.retry()}>Restart</button>
          </div>}
          {mode==='countdown' && <div className="overlay"><h2>{s.countdown}</h2></div>}
          {mode==='replay' && <div className="replay-label">Replay · {seconds(f.tick)} s</div>}
        </div>
      </div>
      <aside>
        <div ref={stick} className="joystick" hidden={!playing && !ready} aria-label="Drag to move">
          <i/><span>Drag to move</span>
        </div>
        {mode==='over' ? <Results session={s}/> : mode==='replay' ? <>
          <h2>Last 5 seconds</h2>
          <p>The red ghost is your move at {seconds(s.run.killer!)} s.</p>
          <button className="primary" onClick={()=>s.finishReplay()}>Stop replay</button>
        </> : <>
          {challenge.notice && <p>{challenge.notice}</p>}
          {challenge.target && <p className="highlight">Friend’s target · {seconds(challenge.target.ticks)} s · {challenge.target.points} pts</p>}
          <div className="actions">
            {ready && <button className="primary" onClick={()=>s.start()}>Play</button>}
            {playing && <button className="primary" onClick={()=>s.pause()}>Pause</button>}
            <GameDialog triggerClass="help" title="How to play" trigger="How to play" onOpen={()=>s.pause()}>
              <Instructions/>
            </GameDialog>
          </div>
          <output className="highlight">{playing && remaining<=60 ? 'Ghosts start at the dashed circles!' :
            f.tick>=3600 && f.tick<3780 ? 'Six ghosts. All my fault.' : ''}</output>
          <section className="tips" aria-label="How to play">
            <h2>How to play</h2>
            <Instructions/>
            <small>Press P or Escape to pause.</small>
          </section>
          <section>
            <b>Personal best</b>
            <p>{seconds(s.records.best.ticks)} s · {s.records.best.points} pts</p>
            <small>Most points in a run · {s.records.points}</small>
          </section>
          {ready && <div className="links">
            <button onClick={()=>s.retry(true)}>New arena</button>
            <button onClick={()=>s.resetRecords()}>Reset records</button>
          </div>}
        </>}
      </aside>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<Game/>)
