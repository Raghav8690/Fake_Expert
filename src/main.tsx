import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { advance, cases, enter, fake, fresh, names, outcome, phases } from './game'
import type { Match } from './game'
import { cast, character, Picker, Portrait, randomCharacter } from './characters'
import { caption } from './captions'
import { Stickers, useReactions } from './reactions'
import { PrivateRoom, lastRoom } from './PrivateRoom'
import './styles.css'

const key = 'fake-expert-practice-v2'
function restore(): Match | null {
  try {
    const m = JSON.parse(sessionStorage.getItem(key) || 'null')
    return m && [...phases, 'lobby', 'results'].includes(m.screen) && cases[m.deck[m.round]] && Array.isArray(m.totals) ? m : null
  } catch { return null }
}
function preference(key:string) {
  try { return localStorage.getItem(key) === 'true' } catch { return false }
}
function remember(key:string, value:boolean) {
  try { localStorage.setItem(key,String(value)) } catch { /* Local preferences are optional. */ }
}
function App() {
  const [privateMode,setPrivateMode]=useState<'join'|'create'|null>(()=>lastRoom() || new URLSearchParams(location.search).has('room')?'join':null)
  const [privateAvatar,setPrivateAvatar]=useState<string>()
  const [saved] = useState(restore)
  const [captionOffset] = useState(() => Math.floor(Math.random()*2))
  const [resume, setResume] = useState(Boolean(saved))
  const [m, set] = useState<Match>(() => saved || fresh())
  const [en,setEnglish] = useState(() => preference('captions-english'))
  const [sound,setSound] = useState(() => preference('practice-sound'))
  const audio = useRef<AudioContext | null>(null)
  const tone = useRef<OscillatorNode | null>(null)
  const reactions = useReactions()
  function pop(enabled = sound) {
    if (!enabled || !window.AudioContext) return
    try {
      const ctx = audio.current ??= new AudioContext()
      void ctx.resume().catch(()=>{})
      tone.current?.disconnect()
      const wave = ctx.createOscillator(), gain = ctx.createGain()
      tone.current = wave
      gain.gain.setValueAtTime(.035,ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.09)
      wave.frequency.setValueAtTime(440,ctx.currentTime)
      wave.frequency.exponentialRampToValueAtTime(290,ctx.currentTime+.09)
      wave.connect(gain); gain.connect(ctx.destination); wave.start(); wave.stop(ctx.currentTime+.1)
      wave.onended = () => { wave.disconnect(); gain.disconnect() }
    } catch { /* The visual interaction remains available. */ }
  }
  const [join, setJoin] = useState(false)
  const [code, setCode] = useState('')
  const [draft, setDraft] = useState('')
  const [choice, select] = useState<number | null>(null)
  const [now, tick] = useState(Date.now)
  const title = useRef<HTMLHeadingElement>(null)
  const phase = m.screen
  const file = cases[m.deck[m.round]]
  const players = names(m)
  const ids = [character(m.avatar)[0], 'uncle', 'bunty', 'billi']
  const say = (event: Parameters<typeof caption>[0]) => caption(event,en,m.round + captionOffset)
  const prompts = [say('example'),say('detail'),say('explain')]
  const winners = players.map((_,i)=>i).filter(i=>m.totals[i] === Math.max(...m.totals))
  const isFake = fake(m) === 0
  const update = (patch: Partial<Match>) => set(v => ({ ...v, ...patch }))
  useEffect(() => {
    try {
      if (phase === 'home' || phase === 'join') sessionStorage.removeItem(key)
      else sessionStorage.setItem(key, JSON.stringify(m))
    } catch { /* Practice still works when browser storage is unavailable. */ }
  }, [m, phase])
  useEffect(() => { setDraft(''); select(null); if (phase !== 'discussion') reactions.clear(); title.current?.focus() }, [phase, resume])
  useEffect(() => {
    if (!m.deadline || resume) return
    function check() {
      const time = Date.now()
      tick(time)
      if (time >= m.deadline) set(v => v.screen === phase && v.deadline === m.deadline ? advance(v, time) : v)
    }
    check()
    const timer = window.setInterval(check, 250)
    return () => clearInterval(timer)
  }, [m.deadline, phase, resume])
  function next(patch: Partial<Match> = {}) {
    const time = Date.now()
    set(v => v.screen === phase ? advance(time >= v.deadline ? v : { ...v, ...patch }, time) : v)
  }
  function open(joining: boolean, avatar: string = randomCharacter()) {
    setJoin(joining); setCode(''); set({ ...fresh(), avatar, screen: 'join' })
  }
  function heading(text: string) { return <h1 tabIndex={-1} ref={title}>{text}</h1> }
  function roster() {
    return <ul className="roster">{players.map((n,i) => <li key={i}><Portrait id={ids[i]}/>{n}<small>{i ? 'Simulated player' : 'You · host'}</small></li>)}</ul>
  }
  const chatReady = m.messages.length < 6 && now - (m.messages.at(-1)?.at || 0) >= 2000
  function sendChat(text: string) {
    const at = Date.now()
    set(current => {
      if (current.screen !== 'discussion' || at >= current.deadline || current.messages.length >= 6 ||
          at - (current.messages.at(-1)?.at || 0) < 2000 || !text.trim() || text.length > 180) return current
      return { ...current, messages: [...current.messages, { text: text.trim(), at }] }
    })
  }
  function answerOf(index: number) {
    return index ? file.clues[index - 1] : m.answer || 'No answer'
  }
  function answerCards() {
    return <div className="answers">{m.order.map(i => <article className={phase === 'vote' && choice === i ? 'selected-suspect' : ''} key={i}>
      <Portrait id={ids[i]}/><b>{players[i]}</b><p>{answerOf(i)}</p>
      {phase === 'discussion' && i !== 0 && <button className="alt" disabled={!chatReady}
        onClick={() => sendChat('@' + players[i] + ' ' + prompts[i - 1])}>{prompts[i - 1]}</button>}
      {phase === 'discussion' && <Stickers player={players[i]} value={reactions.selected[i]} onChange={sticker=>reactions.react(i,sticker,m.deadline)}/>}
    </article>)}</div>
  }
  const revealElapsed = now - (m.deadline - 10_000)
  const stats = phase === 'reveal' ? outcome(m) : null
  const remaining = Math.max(0,Math.ceil((m.deadline-now)/1000))
  return <><header><div className="brand"><img className="brand-logo" src="/logo.png" width="52" height="52" alt=""/> Fake Expert</div><div className="preferences">
    <label><span className="sr-only">Caption language</span><select value={en?'en':'hi'} onChange={e=>{const english=e.target.value==='en'; setEnglish(english); remember('captions-english',english)}}><option value="hi">Hinglish</option><option value="en">English</option></select></label>
    <button aria-pressed={sound} onClick={()=>{setSound(!sound); remember('practice-sound',!sound); pop(!sound)}}>Sound {sound?'on':'off'}</button></div></header><main className={'screen-'+phase + (saved?.deadline && saved.deadline===m.deadline ? ' restored' : '')}>
    {privateMode ? <PrivateRoom mode={privateMode} en={en} initialAvatar={privateAvatar} onExit={()=>setPrivateMode(null)}/> : resume ? <section>{heading('Resume your session?')}<p>Your practice match is saved in this tab.</p><button onClick={() => setResume(false)}>Resume match</button><button className="alt" onClick={() => { set(fresh()); setResume(false) }}>Leave room</button></section>
    : phase === 'home' ? <>
      <div className="hero"><div className="pitch"><small>◉ &nbsp; Social deduction / Private rooms</small><h1 tabIndex={-1} ref={title}>Fake<br/><em>Expert</em><span>.</span></h1>
        <p>One friend has a different topic. Read the live clues. Spot the fake.</p><div className="actions"><button onClick={() => setPrivateMode('create')}>Create private room →</button><button className="alt" onClick={() => setPrivateMode('join')}>Join private room</button></div><button className="link" onClick={()=>open(false)}>Solo practice</button></div>
      <div className="board" aria-hidden="true"><div className="pin-photo second"><Portrait id="bunty" mood="happy"/><b>Bunty</b></div>
      <div className="pin-photo first"><Portrait id="chintu" mood="suspicious"/><b>Detective Chintu</b></div><span className="board-note">{say('home')}</span></div></div>
      <div className="lineup-title"><h2>Meet the lineup</h2><span>Pick a character to play</span></div><div className="lineup">{cast.map(([id,name,color])=><button key={id} style={{backgroundColor:color}} onClick={()=>{setPrivateAvatar(id);setPrivateMode('create')}}><Portrait id={id}/><span>{name}</span></button>)}</div>
      <details><summary>How to play</summary><p>Join with 4–8 friends. Write about your private topic without naming it. After each round, compare clues in chat. Everyone still playing must lock one vote. Catch the fake before the last round, then continue to build your session score.</p></details>
      <details><summary>Privacy and table rules</summary><p>Practice uses fictional cases and saves progress in this browser tab. Keep personal information out of chat, be kind and keep the topic secret.</p></details></>
    : phase === 'join' ? <section>{heading(join ? 'Join practice room' : 'Create practice room')}<form onSubmit={e => { e.preventDefault(); update({ nickname: m.nickname.trim(), screen: 'lobby' }) }}>
      {join && <label>Practice code (DEMO42)<input value={code} onChange={e => setCode(e.target.value.toUpperCase())} pattern="DEMO42" title="Use DEMO42 for solo practice" required /></label>}
      <label>Nickname<input value={m.nickname} maxLength={20} onChange={e => update({ nickname: e.target.value })} autoComplete="off" /></label>
      <Picker value={character(m.avatar)[0]} en={en} onChange={avatar=>{update({avatar});pop()}}/>
      <button disabled={m.nickname.trim().length < 2 || players.slice(1).some(n => n.toLowerCase() === m.nickname.trim().toLowerCase())}>Enter lobby</button></form></section>
    : phase === 'lobby' ? <section><small>Room DEMO42</small>{heading('Practice lobby')}{roster()}<p className="caption">{say('lobby')}</p><details><summary>Change character</summary><Picker value={ids[0]} en={en} onChange={avatar=>{update({avatar});pop()}}/></details><details><summary>How to play</summary><p>Only the fake misses the topic. Give a specific clue without naming it. Vote for one suspect, then the fake gets a final guess.</p></details><label>Match length<select value={m.rounds} onChange={e => update({ rounds: e.target.value==='3'?3:5 })}><option value="5">5 rounds</option><option value="3">3 rounds · quick match</option></select></label><label>First-round role<select value={m.startFake ? 'fake' : 'real'} onChange={e => update({ startFake: e.target.value === 'fake' })}><option value="real">Real Expert</option><option value="fake">Fake Expert</option></select></label><button onClick={() => {pop();set(enter(m, 'role', Date.now()))}}>Ready & start match</button></section>
    : phase === 'results' ? <section>{heading('Final standings')}<div className="winners">{winners.map(i=><div key={i}><Portrait id={ids[i]} mood="happy"/><strong>{players[i]}</strong></div>)}</div><p>{say('win')}</p><ol>{[0,1,2,3].sort((a,b) => m.totals[b]-m.totals[a]).map(i => <li key={i} value={1+m.totals.filter(s => s>m.totals[i]).length}>{players[i]} · {m.totals[i]} pts</li>)}</ol>{([['FBI Agent',m.correctVotes],['Professional Liar',m.escapes]] as const).map(([award,counts])=>counts && Math.max(...counts)>0 && <p key={award}><b>{award}</b> · {players.filter((_,i)=>counts[i]===Math.max(...counts)).join(', ')}</p>)}<button onClick={() => set({ ...fresh(m.deck.slice(0,m.rounds)), rounds: m.rounds, screen: 'lobby', nickname: m.nickname, avatar: m.avatar, startFake: m.startFake })}>{say('again')}</button></section>
    : <section><div className="meta"><small>Round {m.round+1} / {m.rounds} · {file.category}</small><b className={remaining<=5?"timer low":"timer"}>{remaining}s</b></div>
      {phase === 'role' && <><div className="role-portrait"><Portrait id={ids[0]} mood={isFake?'shocked':'suspicious'}/></div><small>{say(isFake?'fake':'real')}</small>{heading(isFake ? 'You’re the Fake Expert' : 'You’re a Real Expert')}<p>{isFake ? 'You only know the category. Bluff your way through the question.' : 'Your secret topic is ' + file.topic + '. Answer without naming it.'}</p><p>{file.question}</p></>}
      {phase === 'answer' && <><div className="mini-host"><Portrait id="chintu" mood={remaining<=5?'shocked':'neutral'}/>{say('answer')}</div>{heading(file.question)}<label>Your answer<textarea value={m.answerDraft} maxLength={180} onChange={e => update({answerDraft: e.target.value})} /></label><p>{m.answerDraft.length}/180 · 3 of 4 submitted</p><button disabled={!m.answerDraft.trim()} onClick={() => next({ answer: m.answerDraft.trim() })}>Lock answer</button></>}
      {phase === 'discussion' && <>{heading('Interrogate the experts')}{answerCards()}<h2>Discussion</h2>{m.messages.map(msg => <p key={msg.at}><b>{m.nickname}</b> {msg.text}</p>)}<form onSubmit={e => { e.preventDefault(); sendChat(draft); setDraft('') }}><label>Message ({m.messages.length}/6)<input value={draft} maxLength={180} onChange={e => setDraft(e.target.value)} /></label><button disabled={!draft.trim() || !chatReady}>Send</button></form></>}
      {phase === 'vote' && <>{heading('Who is bluffing?')}<p>{say('vote')}</p>{answerCards()}<fieldset><legend>Select one suspect or abstain</legend>{players.slice(1).map((n,i) => <label key={n}><input type="radio" name="vote" checked={choice===i+1} onChange={() => select(i+1)} /> {n}</label>)}</fieldset><button onClick={() => {pop();next({ballot:choice})}}>{choice ? 'Lock vote' : 'Abstain'}</button></>}
      {phase === 'guess' && <><small className="stamp">Ballot closed</small>{heading(isFake ? 'Guess the topic' : 'Ballots locked')}<p>{isFake ? 'One private guess before the reveal.' : say('wait')}</p>{isFake && (m.guess ? <p>Guess locked.</p> : <><label>Secret topic<input value={draft} maxLength={180} onChange={e => setDraft(e.target.value)} /></label><button disabled={!draft.trim()} onClick={() => {if(Date.now()<m.deadline) update({guess:draft.trim()})}}>Lock guess</button></>)}</>}
      {stats && <>{heading('Final accusation')}<p className="verdict">{stats.caught === null ? 'No single suspect led the vote. ' + say('tied') : players[stats.caught] + ' received the most votes.'}</p>
      {revealElapsed >= 3000 && <div className="reveal-role"><Portrait id={ids[fake(m)]} mood={stats.caught===fake(m)?'shocked':'happy'}/><div><strong className="stamp">Fake Expert · {players[fake(m)]}</strong><p>{stats.caught===fake(m)?say('caught'):stats.caught===null?say('escaped'):players[stats.caught]+' was a Real Expert. '+say('innocent')}</p></div></div>}
      {revealElapsed >= 6000 && <><h2>{file.topic}</h2><p>Fake’s answer: {answerOf(fake(m))}</p><p>Final guess: {stats.guess || 'No guess submitted'}{stats.guess && (stats.correct?' · Correct':' · Incorrect')}</p><p>{say(!stats.guess?'blank':!stats.correct?'wrong':stats.caught===fake(m)?'comeback':'correct')}</p>{stats.scores.map((s,i) => <article key={i}><b>{players[i]} · {i===fake(m) ? 'Fake' : 'Real'} · {stats.counts[i]} votes</b><p>{s.reason} · +{s.points} this round · {m.totals[i]} total</p></article>)}<button onClick={() => next()}>{m.round + 1 === m.rounds ? 'See standings' : 'Next round'}</button></>}</>}
    </section>}
    {!resume && phase !== 'home' && <button className="link" onClick={() => set(fresh())}>← Return home</button>}
  </main></>
}

createRoot(document.getElementById('root')!).render(<App />)
