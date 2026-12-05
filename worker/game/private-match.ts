import type { ClueMode, Message, Phase, Player, Round, View, VoteResult } from '../../shared/private-room.ts'
import { pairs } from '../content/pairs.ts'

type Seat = Player & { credential:string; recovery?:string; offlineUntil?:number; eliminatedIn?:number; savedVote?:{turn:number;target:string} }
export type Room = {
  players:Seat[]; host:string; phase:Phase; rounds:number; cycle:number; step:number;
  turn:number; deadline:number; expires:number; fake:string; deck:number[]; flipped:boolean;
  board:Round[]; votes:Record<string,string>; chat:Message[]; news:string; result:string
  lastVote?:VoteResult
  runoffCandidates?:string[]
  game?:number; mode?:ClueMode; question?:string; scores?:Record<string,number>; awards?:Record<string,number>; departed?:string[]
}
export function room(now:number):Room {
  return { players:[],host:'',phase:'lobby',rounds:3,cycle:1,step:0,turn:0,
    deadline:0,expires:now+1800000,fake:'',deck:[],flipped:false,board:[],votes:{},chat:[],news:'',result:'' }
}
function pick<T>(items:T[]) {
  const n=crypto.getRandomValues(new Uint32Array(1))[0]
  return items[Math.floor(n / 4294967296 * items.length)]
}
function beginWriting(r:Room, now:number) {
  let available=pairs.map((_,i)=>i).filter(i=>!r.deck.includes(i))
  if (!available.length) available=pairs.map((_,i)=>i).filter(i=>i!==r.deck.at(-1))
  r.deck.push(pick(available))
  r.flipped=pick([true,false])
  r.step++; r.turn++; r.phase='write'; r.deadline=now+30000
  const prompts=['What would remind someone of your topic?', 'Where might it show up in a story?',
    'What would make it a surprise?', 'What would you compare it to?', 'How would you describe it in a review?',
    'What detail would a friend remember?', 'When might it catch your attention?']
  r.question=r.mode==='question'?pick(prompts.filter(q=>q!==r.question)):''
  r.board.push({number:r.board.length+1,entries:r.players.filter(p=>p.active)
    .map(p=>({id:p.id,text:'',locked:false,edited:0}))})
}
function closeWriting(r:Room) {
  r.board.at(-1)!.entries.forEach(e=>{e.locked=true})
  r.phase='vote'; r.turn++; r.deadline=0; r.votes={}; r.chat=[]
}
export function occupants(r:Room) {
  return r.players.filter(p=>!r.departed?.includes(p.id))
}
export function admit(r:Room,p:Seat) {
  const present=occupants(r)
  if(present.some(seat=>seat.id===p.id)) return
  requireRule(present.length<8,'Room is full.')
  const used=new Set(present.map(seat=>seat.name.toLowerCase()))
  if(used.has(p.name.toLowerCase())){
    requireRule(r.players.includes(p),'That nickname is already in the room.')
    const base=p.name.slice(0,16)
    let suffix=2
    while(used.has((base+' '+suffix).toLowerCase()))suffix++
    p.name=base+' '+suffix
  }
  if(!r.players.includes(p))r.players.push(p)
  r.departed=r.departed?.filter(id=>id!==p.id)
  p.ready=false
  p.active=p.eliminatedIn===undefined || p.eliminatedIn!==(r.game || 1)
  if(!r.host)r.host=p.id
  if(!p.active || (r.phase!=='write' && r.phase!=='vote'))return
  if(!r.fake)r.fake=p.id
  const entries=r.board.at(-1)!.entries
  if(r.phase==='write' && !entries.some(e=>e.id===p.id))entries.push({id:p.id,text:'',locked:false,edited:0})
  if(r.phase==='vote' && p.savedVote?.turn===r.turn && present.some(v=>v.active && v.id===p.savedVote!.target)
    && (!r.runoffCandidates || r.runoffCandidates.includes(p.savedVote.target)))r.votes[p.id]=p.savedVote.target
}

export function depart(r:Room,id:string,now:number) {
  const p=occupants(r).find(seat=>seat.id===id)
  if(!p)return
  r.departed??=[]
  r.departed.push(id)
  p.active=false;p.ready=false;delete p.offlineUntil
  p.credential=''
  const present=occupants(r), active=present.filter(v=>v.active)
  if(r.host===id)r.host=present[0]?.id || ''
  if(r.phase!=='write' && r.phase!=='vote')return
  if(r.fake===id)r.fake=active.length?pick(active).id:''
  if(r.phase==='write'){
    const entries=r.board.at(-1)!.entries
    if(active.length>=2 && active.every(v=>entries.some(e=>e.id===v.id && e.locked)))closeWriting(r)
    return
  }
  if(r.votes[id])p.savedVote={turn:r.turn,target:r.votes[id]}
  delete r.votes[id]
  for(const [voter,target] of Object.entries(r.votes))if(target===id)delete r.votes[voter]
  if(r.runoffCandidates?.includes(id)){
    r.runoffCandidates=r.runoffCandidates.filter(candidate=>candidate!==id)
    if(r.runoffCandidates.length<2){
      delete r.runoffCandidates
      r.votes={};r.turn++;r.news='A tied player left. Vote again among the remaining players.'
    } else r.news='A tied player left. Vote among the remaining tied players.'
  }
  if(active.length>=2 && active.every(v=>r.votes[v.id]))resolveVote(r,now)
}
function startGame(r:Room,now:number) {
  const seats=r.players.filter(p=>!r.departed?.includes(p.id))
  requireRule(seats.length>=4,'Four returning players are needed to continue.')
  r.fake=pick(seats.filter(p=>p.id!==r.fake)).id
  for(const p of seats){p.active=true;delete p.eliminatedIn}
  r.game=(r.game || 0)+1;r.cycle=1;r.step=0;r.deck=[];r.board=[];r.votes={};r.chat=[]
  r.lastVote=undefined;r.awards={};r.result='';r.news='';r.expires=now+3600000
  beginWriting(r,now)
}
function resolveVote(r:Room, now:number) {
  const active=r.players.filter(p=>p.active)
  const ballots=Object.values(r.votes)
  const rows=occupants(r).map(p=>({
    id:p.id,eligible:p.active,votedFor:r.votes[p.id] ?? null,
    received:ballots.filter(target=>target===p.id).length
  }))
  r.lastVote={cycle:r.cycle,eliminated:null,rows}
  const highest=Math.max(...rows.map(row=>row.received))
  const tied=rows.filter(row=>row.received===highest)
  if(tied.length>1 && !r.runoffCandidates){
    const candidates=tied.map(row=>row.id)
    r.runoffCandidates=candidates
    r.news='Tied for the lead: '+r.players.filter(p=>candidates.includes(p.id)).map(p=>p.name).join(', ')+'.'
    r.turn++
    r.votes={}
    return
  }
  delete r.runoffCandidates
  const eliminated=pick(tied).id
  r.lastVote.eliminated=eliminated
  const out=r.players.find(p=>p.id===eliminated)!
  out.active=false;out.eliminatedIn=r.game || 1
  r.news=(tied.length>1?'Runoff tied. Tie broken by draw. ':'')+out.name+' was eliminated.'
  if (out.id===r.fake || r.step>=r.rounds || active.length===2) {
    r.phase='intermission'; r.turn++; r.deadline=0; r.expires=now+900000
    const faker=r.players.find(p=>p.id===r.fake)!
    const caught=out.id===r.fake
    r.result=caught?'The group caught '+faker.name+'. Correct final ballots earn 100 points.':faker.name+' escaped and earns 100 points. Real Experts earn 0.'
    r.scores??={}; r.awards={}
    for(const player of r.players){
      const won=caught?r.votes[player.id]===r.fake:player.id===r.fake
      r.awards[player.id]=won?100:0
      r.scores[player.id]=(r.scores[player.id] || 0)+r.awards[player.id]
    }
    return
  }
  r.cycle++;r.votes={};r.chat=[]
  beginWriting(r,now)
}
export function expirePhase(r:Room,now:number) {
  if (r.deadline && now>=r.deadline) {
    if (r.phase==='write') closeWriting(r)
    else r.deadline=0
  }
}
function requireRule(ok:unknown, message:string): asserts ok {
  if (!ok) throw new Error(message)
}
export function act(r:Room,id:string,cmd:{type:string;turn:number;text?:string;target?:string;rounds?:number;mode?:ClueMode},now:number) {
  const p=r.players.find(p=>p.id===id)
  requireRule(p && !r.departed?.includes(id),'You have left this room.')
  requireRule(cmd.turn===r.turn && (!r.deadline || now<r.deadline),'That phase has finished.')
  if(r.phase==='intermission'){
    requireRule(id===r.host,'Only the host can continue or finish the session.')
    if(cmd.type==='finish'){r.phase='ended';r.turn++;return}
    requireRule(cmd.type==='continue','Choose Continue or End session.')
    startGame(r,now);return
  }
  requireRule(p.active,'Spectators can watch the board.')
  if (r.phase==='lobby') {
    if(cmd.type==='ready') {p.ready=!p.ready;return}
    requireRule(id===r.host,'Only the host can do that.')
    if(cmd.type==='settings') {
      if(cmd.mode!==undefined){
        requireRule(cmd.mode==='free' || cmd.mode==='question' || cmd.mode==='draw','Choose a supported clue mode.')
        r.mode=cmd.mode;return
      }
      requireRule(cmd.rounds===1 || cmd.rounds===3 || cmd.rounds===5,'Choose 1, 3 or 5 rounds.')
      r.rounds=cmd.rounds;return
    }
    const present=occupants(r)
    requireRule(cmd.type==='start' && present.length>=4 && present.every(p=>p.ready),'At least four players must join and everyone must be ready.')
    startGame(r,now);return
  }
  if (r.phase==='write' && (cmd.type==='draft' || cmd.type==='submit' || cmd.type==='lock_drawing')) {
    const entries=r.board.at(-1)!.entries
    const entry=entries.find(e=>e.id===id)!
    requireRule(!entry.locked,'This clue is locked.')
    if(r.mode==='draw'){
      requireRule(cmd.type==='lock_drawing','Use the drawing pad for this round.')
      entry.locked=true
    } else {
      requireRule(cmd.type!=='lock_drawing' && typeof cmd.text==='string' && cmd.text.length<=180,'Write up to 180 characters.')
      if(cmd.type==='submit') requireRule(cmd.text.trim(),'Write a clue first.')
      if(cmd.type==='draft' && now-entry.edited<200) return
      entry.text=cmd.text;entry.locked=cmd.type==='submit'
    }
    entry.edited=now
    if(r.players.filter(v=>v.active).every(v=>entries.some(e=>e.id===v.id && e.locked))) closeWriting(r)
    return
  }
  requireRule(r.phase==='vote','This action is unavailable now.')
  if(cmd.type==='chat') {
    const mine=r.chat.filter(msg=>msg.id===id)
    requireRule(typeof cmd.text==='string' && cmd.text.trim() && cmd.text.length<=180,'Write up to 180 characters.')
    requireRule(mine.length<6 && now-(mine.at(-1)?.at || 0)>=2000,'Allow two seconds between messages. Six per discussion.')
    r.chat.push({id,text:cmd.text.trim(),at:now});return
  }
  requireRule(cmd.type==='vote' && !r.votes[id],'Your ballot is locked.')
  requireRule(cmd.target!==id && r.players.some(v=>v.id===cmd.target && v.active),'Choose another active player.')
  if(r.runoffCandidates) requireRule(r.runoffCandidates.includes(cmd.target!),'Choose a tied player for the runoff.')
  r.votes[id]=cmd.target!
  if(Object.keys(r.votes).length===r.players.filter(v=>v.active).length) resolveVote(r,now)
}
export function view(r:Room,id:string):View {
  const playing=(r.phase==='write' || r.phase==='vote') && r.players.some(p=>p.id===id && p.active)
  return {phase:r.phase,turn:r.turn,rounds:r.rounds,cycle:r.cycle,step:r.step,deadline:r.deadline,
    game:r.game || 1,mode:r.mode || 'free',question:r.question || '',scores:r.scores || {},awards:r.awards || {},departed:r.departed || [],
    players:r.players.map(({id,name,avatar,active,ready})=>({id,name,avatar,active,ready})),
    host:r.host,me:id,topic:playing?pairs[r.deck.at(-1)!][Number((r.fake===id)!==r.flipped)]:'',
    role:playing?(r.fake===id?'Fake Expert':'Real Expert'):'',board:r.board,chat:r.chat,myVote:r.votes[id] || '',
    voteCount:Object.keys(r.votes).length,news:r.news,result:r.result,
    runoffCandidates:r.runoffCandidates ?? [],
    lockedVoters:r.phase==='vote'?Object.keys(r.votes):[],lastVote:r.lastVote ?? null}
}
