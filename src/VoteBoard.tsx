import type { View } from '../shared/private-room'
import { Portrait } from './characters'

export function VoteBoard({room}:{room:View}) {
  const voting=room.phase==='vote'
  const result=room.lastVote
  if(!voting && !result)return null

  return <table className="vote-board">
    <caption>{room.runoffCandidates?.length?'Tiebreaker votes':'Vote board'} · Elimination {voting?room.cycle:result?.cycle}</caption>
    <thead><tr><th scope="col">Member</th><th scope="col">{voting?'Ballot status':'Voted for'}</th>
      {!voting && <th scope="col">Votes received</th>}</tr></thead>
    <tbody>{room.players.filter(p=>voting?!room.departed.includes(p.id):result?.rows.some(row=>row.id===p.id)).map(player=>{
      const row=result?.rows.find(entry=>entry.id===player.id)
      const choice=room.players.find(p=>p.id===row?.votedFor)
      const eligible=player.active || !!room.runoffCandidates?.length
      const status=!eligible?'Spectating':room.lockedVoters.includes(player.id)?'Locked':'Pending'
      return <tr key={player.id}>
        <th scope="row"><span className="vote-identity"><Portrait id={player.avatar}/>{player.name}</span>{!voting && result?.eliminated===player.id && <small>Eliminated</small>}</th>
        <td>{voting?status:choice?.name ?? (row?.eligible?'Did not vote':'Spectating')}</td>
        {!voting && <td>{row?.received ?? 0}</td>}
      </tr>
    })}</tbody>
  </table>
}
