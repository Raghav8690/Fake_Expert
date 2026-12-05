import type { View } from '../shared/private-room'
import { Portrait } from './characters'

export function RoomLeaderboard({room}:{room:View}) {
  const players=room.players.filter(p=>!room.departed.includes(p.id)).sort((a,b)=>(room.scores[b.id] || 0)-(room.scores[a.id] || 0))
  const showGains=room.phase==='intermission' || room.phase==='ended'
  return <aside className="room-ranks" aria-label="Session leaderboard">
    <h2>Leaderboard</h2><small>Session points</small>
    <ol>{players.map(p=><li key={p.id}>
      <Portrait id={p.avatar}/>
      <span><b>{p.name}</b><small>{room.departed.includes(p.id)?'Left room':p.id===room.me?'You':!p.active?'Spectating':''}</small></span>
      <strong>{room.scores[p.id] || 0}{showGains && <small>+{room.awards[p.id] || 0}</small>}</strong>
    </li>)}</ol>
  </aside>
}
