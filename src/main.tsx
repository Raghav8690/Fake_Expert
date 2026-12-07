import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { cast, Portrait } from './characters'
import { caption } from './captions'
import { PrivateRoom, lastRoom } from './PrivateRoom'
import { previewCharacter, setSoundEnabled, soundEnabled, unlockAudio } from './audio'
import './styles.css'

function preference(key:string) {
  try { return localStorage.getItem(key) === 'true' } catch { return false }
}
function remember(key:string, value:boolean) {
  try { localStorage.setItem(key,String(value)) } catch { /* Local preferences are optional. */ }
}
function App() {
  const [privateMode,setPrivateMode]=useState<'join'|'create'|null>(()=>lastRoom() || new URLSearchParams(location.search).has('room')?'join':null)
  const [privateAvatar,setPrivateAvatar]=useState<string>()
  const [captionOffset] = useState(() => Math.floor(Math.random()*2))
  const [en,setEnglish] = useState(() => preference('captions-english'))
  const [sound,setSound] = useState(soundEnabled)
  useEffect(()=>{
    document.addEventListener('click',unlockAudio,true)
    document.addEventListener('keydown',unlockAudio,true)
    return ()=>{
      document.removeEventListener('click',unlockAudio,true)
      document.removeEventListener('keydown',unlockAudio,true)
    }
  },[])
  return <><header><div className="brand"><img className="brand-logo" src="/logo.webp" width="52" height="52" alt=""/> Fake Expert</div><div className="preferences">
    <label><span className="sr-only">Caption language</span><select value={en?'en':'hi'} onChange={e=>{const english=e.target.value==='en'; setEnglish(english); remember('captions-english',english)}}><option value="hi">Hinglish</option><option value="en">English</option></select></label>
    <button type="button" className="sound-switch" role="switch" aria-label="Sound" aria-checked={sound}
      onClick={()=>{setSoundEnabled(!sound);setSound(!sound)}}>
      <span className="sound-track" aria-hidden="true"/>
      <span>Sound {sound?'on':'off'}</span>
    </button></div></header><main className={privateMode?'screen-room':'screen-home'}>
    {privateMode ? <PrivateRoom mode={privateMode} en={en} initialAvatar={privateAvatar} onExit={()=>setPrivateMode(null)}/> : <>
      <div className="hero"><div className="pitch"><small>◉ &nbsp; Social deduction / Private rooms</small><h1>Fake<br/><em>Expert</em><span>.</span></h1>
        <p>One friend has a different topic. Read the live clues. Spot the fake.</p><div className="actions"><button onClick={() => setPrivateMode('create')}>Create private room →</button><button className="alt" onClick={() => setPrivateMode('join')}>Join private room</button></div></div>
      <div className="board" aria-hidden="true"><div className="pin-photo second"><Portrait id="bunty" mood="happy"/><b>Bunty</b></div>
      <div className="pin-photo first"><Portrait id="chintu" mood="suspicious"/><b>Detective Chintu</b></div><span className="board-note">{caption('home',en,captionOffset)}</span></div></div>
      <div className="lineup-title"><h2>Meet the lineup</h2><span>Pick a character to play</span></div><div className="lineup">{cast.map(([id,name,color])=><button key={id} style={{backgroundColor:color}} onClick={()=>{previewCharacter(id);setPrivateAvatar(id);setPrivateMode('create')}}><Portrait id={id}/><span>{name}</span></button>)}</div>
      <details><summary>How to play</summary><p>Join with 4–8 friends. Take turns giving clues in join order. You have up to 60 seconds to give yours without naming your topic. After each round, compare clues and vote. Active players vote on eliminations. Everyone in the room votes in tiebreakers. The fake wins by surviving the last round or reaching the final two.</p></details>
      <details><summary>Privacy and table rules</summary><p>Keep personal information out of chat, be kind and keep the topic secret.</p></details></>}
  </main></>
}

createRoot(document.getElementById('root')!).render(<App />)
