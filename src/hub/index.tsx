import {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {GameDialog} from '../GameDialog'
import '@fontsource/archivo-black/latin.css'
import '@fontsource-variable/nunito'
import './hub.css'

import {games} from './catalogue'

const paths = {
  dice: <><rect x="3" y="3" width="18" height="18" rx="4"/><path strokeWidth="3.4" d="M8 8h.01M12 12h.01M16 16h.01"/></>,
  help: <><circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 3c-.8.2-1 .7-1 1.6M12 17h.01"/></>,
  solo: <><circle cx="12" cy="7.5" r="4"/><path d="M4.5 21v-1a7.5 6 0 0 1 15 0v1z"/></>,
  group: <><circle cx="9" cy="8" r="3.6"/><path d="M2 20v-.5a7 5 0 0 1 14 0v.5zM16 5a3.5 3.5 0 0 1 0 6.8M18 15q4 .9 4 5h-3"/></>,
  play: <path d="M6 4v16l14-8Z" fill="currentColor" strokeWidth="3.5"/>,
}
function Icon({name}:{name:keyof typeof paths}) {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

type Game = typeof games[number]

function GameCard({game}:{game:Game}) {
  return <a className="game" href={game.href} data-type={game.type}>
    <div className="art"><img src={game.art} width="720" height="352" alt=""/></div>
    <div className="copy">
      <div className="tags"><span><Icon name={game.type === 'Party' ? 'group':'solo'}/>{game.players}</span><i/>{game.type}</div>
      <h2>{game.name}</h2>
      <p>{game.hook}</p>
      <span className="play"><Icon name="play"/>Play now</span>
    </div>
  </a>
}

function Surprise() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [pick,setPick] = useState<Game>()
  const [shuffling,setShuffling] = useState(false)

  function shuffle() {
    const choices = games.filter(game=>game!==pick)
    setPick(choices[Math.floor(Math.random()*choices.length)] ?? games[0])
    setShuffling(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    if (!dialog.current?.open) dialog.current?.showModal()
  }

  useEffect(()=>{
    if (!pick) return
    if (!shuffling) {
      dialog.current?.querySelector('a')?.focus({preventScroll:true})
      return
    }
    const timer = window.setTimeout(()=>setShuffling(false),1350)
    return ()=>window.clearTimeout(timer)
  },[pick,shuffling])

  return <>
    <button className="shuffle" aria-haspopup="dialog" onClick={shuffle}>
      <Icon name="dice"/> Surprise me
    </button>
    <dialog ref={dialog} className="surprise" aria-label="Surprise me"
      onClose={()=>{setShuffling(false);setPick(undefined)}}
      onClick={e=>{if (e.target===e.currentTarget) e.currentTarget.close()}}>
      <div className="draw">
        <div className="ribbon" role="status"><Icon name="dice"/>{shuffling ? 'Shuffling…' : 'Your pick!'}</div>
        {pick && (shuffling ? <div className="deck" aria-hidden="true">
          {[pick,games[(games.indexOf(pick)+1)%games.length]].map((game,i)=>
            <div key={i}><img src={game.art} alt=""/>{game.name}</div>)}
        </div> : <div className="winner"><GameCard game={pick}/></div>)}
        <div className="options">
          {!shuffling && <button className="shuffle" onClick={shuffle}><Icon name="dice"/>Surprise me again</button>}
          <button className="manual" onClick={()=>dialog.current?.close()}>Choose manually</button>
        </div>
      </div>
    </dialog>
  </>
}

function Hub() {
  return <>
    <div className="floaties" aria-hidden="true">
      <span>🎮</span><span>👻</span><span>😜</span><span>🎲</span>
      <span>👾</span><span>⚡</span><span>💎</span><span>😎</span>
      <span>😂</span><span>🕹️</span><span>🚀</span><span>✨</span>
    </div>
    <header><div className="bar">
      <img className="brand" src="/playroom-logo.webp" width="128" height="96" alt="PlayRoom"/>
      <nav aria-label="Game options">
        <GameDialog title="How to play" triggerClass="help" trigger={<><Icon name="help"/> <span>How to play</span></>}>
          {games.map(game => <section key={game.href}><h3>{game.name}</h3><p>{game.instructions}</p>
            <a href={game.href}>Play {game.name} →</a></section>)}
        </GameDialog>
        <Surprise/>
      </nav>
    </div></header>
    <main>
      <h1>
        <svg viewBox="0 0 56 62" aria-hidden="true"><path d="M44 20 35 3M29 32 6 20M25 46 4 50" stroke="#211c2b" strokeWidth="6" strokeLinecap="round"/></svg>
        <span>Pick</span> <span>a</span> <span>game<span>.</span></span>
        <svg viewBox="0 0 66 72" aria-hidden="true"><path d="M30 4Q35 31 57 34Q34 37 30 64Q24 39 4 34Q24 32 30 4Z" fill="#ffcb3b" stroke="#211c2b" strokeWidth="4" strokeLinejoin="round"/></svg>
      </h1>
      <div className="shelf">
        {games.map(game => <GameCard key={game.href} game={game}/>)}
      </div>
    </main>
  </>
}

const invites = new URLSearchParams(location.search).getAll('room')
if (invites.length === 1 && /^[A-Za-z2-9]{6}$/.test(invites[0])) {
  location.replace('/games/fake-expert/?room=' + invites[0].toUpperCase())
} else createRoot(document.getElementById('root')!).render(<Hub/>)
