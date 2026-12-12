import assert from 'node:assert/strict'
import test from 'node:test'
import {act,admit,depart,expirePhase,nextWriter,occupants,room,view} from '../../worker/game/private-match.ts'
import {DrawingRelay} from '../../worker/game/live-drawing.ts'
import {pairs} from '../../worker/content/pairs.ts'
import {questions} from '../../worker/content/questions.ts'

function match(rounds=1,mode='free',count=4) {
  const r=room(1000)
  r.host='0'
  r.players=Array.from({length:count},(_,i)=>({id:String(i),name:'Player '+i,avatar:'chintu',credential:'private',
    ready:true,active:true}))
  act(r,'0',{type:'settings',turn:0,rounds},1000)
  act(r,'0',{type:'settings',turn:0,mode},1000)
  act(r,'0',{type:'start',turn:0},1000)
  return r
}
test('each seat sees exactly its own topic and private role, including the host',()=>{
  const r=match(3)
  const views=r.players.map(p=>view(r,p.id))
  const real=views.filter(v=>v.role==='Real Expert')
  const fake=views.filter(v=>v.role==='Fake Expert')
  assert.equal(real.length,3)
  assert.equal(fake.length,1)
  assert.equal(new Set(real.map(v=>v.topic)).size,1)
  assert.notEqual(fake[0].topic,real[0].topic)
  assert.ok(views.every(v=>!('credential' in v.players[0]) && !('deck' in v) && !('fake' in v)))
})

function submitClues(r) {
  const now=r.deadline-60000
  for(const entry of r.board.at(-1).entries.filter(e=>!e.locked && r.players.some(p=>p.id===e.id && p.active))){
    act(r,entry.id,{type:'submit',turn:r.turn,text:'Clue '+entry.id},now)
  }
}

function lockAll(r,target,now) {
  const eligible=r.players.filter(p=>p.active)
  const turn=r.turn
  for(const p of eligible){
    const choice=p.id===target?eligible.find(x=>x.id!==target).id:target
    act(r,p.id,{type:'vote',turn,target:choice},now)
  }
}

for(const mode of ['free','question','draw']){
  test(mode+' gives each player an exclusive 60-second turn before the ballot',()=>{
    const r=match(3,mode)
    if(mode!=='question')assert.equal(view(r,r.host).question,'')
    const command=mode==='draw'?{type:'lock_drawing'}:{type:'submit',text:'My clue'}
    let now=1000
    for(const [i,player] of r.players.entries()){
      const turn=r.turn, other=r.players[(i+1)%4]
      assert.equal(view(r,other.id).writer,player.id)
      assert.equal(r.deadline,now+60000)
      assert.throws(()=>act(r,other.id,{...command,turn},now+1),/your clue turn/)
      if(i%2===0){
        now+=60000
        expirePhase(r,now)
      }else{
        now+=3000
        act(r,player.id,{...command,turn},now)
      }
      assert.throws(()=>act(r,player.id,{...command,turn},now+1),/phase/)
    }
    assert.equal(r.phase,'vote')
    assert.equal(r.deadline,0)
    assert.equal(r.writer,undefined)
  })
}

test('leaving a queued seat preserves the timer and leaving the writer advances exactly once',()=>{
  const r=match(3), queued=r.players[1]
  depart(r,queued.id,2000)
  assert.equal(r.writer,'0')
  assert.equal(r.deadline,61000)
  admit(r,queued)
  act(r,'0',{type:'draft',text:'Visible clue',turn:r.turn},3000)
  depart(r,'0',4000)
  assert.equal(r.writer,'1')
  assert.equal(r.deadline,64000)
  admit(r,r.players[0])
  assert.equal(r.writer,'1')
  assert.deepEqual(r.board[0].entries[0],{id:'0',text:'Visible clue',locked:true,edited:3000})
})

test('an existing shared-timer round keeps earlier submissions when starting its first individual turn',()=>{
  const r=match(3)
  delete r.writer
  const [first,second]=r.board[0].entries
  first.locked=true
  second.text='Existing draft'
  nextWriter(r,20000)
  assert.equal(r.writer,'1')
  assert.equal(r.deadline,80000)
  assert.equal(second.text,'Existing draft')
})

test('only writing has a deadline; every eligible ballot is required each round',()=>{
  const r=match(3)
  assert.equal(r.deadline,61000)
  act(r,'0',{type:'draft',text:'Working clue',turn:r.turn},2000)
  expirePhase(r,61000)
  assert.equal(r.writer,'1')
  assert.equal(r.deadline,121000)
  submitClues(r)
  assert.equal(r.phase,'vote')
  assert.equal(r.deadline,0)
  assert.equal(r.board[0].entries[0].text,'Working clue')
  const target=r.players.find(p=>p.id!==r.fake).id
  for(const p of r.players.filter(p=>p.id!==target)){
    act(r,p.id,{type:'vote',turn:r.turn,target},70000)
    assert.throws(()=>act(r,p.id,{type:'vote',turn:r.turn,target},71000),/locked/)
  }
  expirePhase(r,300000)
  assert.equal(r.phase,'vote')
  assert.deepEqual(view(r,target).lockedVoters.length,3)
  assert.equal(view(r,target).lastVote,null)
  act(r,target,{type:'vote',turn:r.turn,target:r.fake},300001)
  assert.equal(r.phase,'write')
  assert.equal(r.step,2)
  assert.equal(r.deadline,360001)
  assert.equal(r.lastVote.eliminated,target)
  assert.equal(view(r,target).topic,'')
  assert.throws(()=>act(r,target,{type:'draft',turn:r.turn,text:'late'},310000),/Spectators/)
})

test('escape awards, continuation, capture awards and final manual stop',()=>{
  const r=match()
  const host=r.host
  const first=r.fake
  submitClues(r)
  lockAll(r,r.players.find(p=>p.id!==first).id,35000)
  assert.equal(r.phase,'intermission')
  assert.equal(r.deadline,0)
  assert.equal(r.scores[first],100)
  assert.equal(Object.values(r.scores).reduce((a,b)=>a+b,0),100)
  const totals={...r.scores},oldTurn=r.turn
  act(r,host,{type:'continue',turn:r.turn},40000)
  assert.equal(r.game,2)
  assert.notEqual(r.fake,first)
  assert.equal(r.rounds,1)
  assert.equal(r.step,1)
  assert.ok(r.players.every(p=>p.active))
  assert.deepEqual(r.scores,totals)
  assert.equal(r.lastVote,undefined)
  assert.throws(()=>act(r,host,{type:'continue',turn:oldTurn},40001))
  submitClues(r)
  lockAll(r,r.fake,75000)
  assert.equal(r.phase,'intermission')
  for(const p of r.players)assert.equal(r.scores[p.id],totals[p.id]+(p.id===r.fake?0:100))
  act(r,host,{type:'finish',turn:r.turn},76000)
  assert.equal(r.phase,'ended')
  assert.throws(()=>act(r,host,{type:'continue',turn:r.turn},77000))
})

test('five guided rounds avoid repeats even when the same theme keeps coming up',t=>{
  // Always take the first available option, including the first four object pairs.
  t.mock.method(crypto,'getRandomValues',array=>array.fill(0))
  const r=match(5,'question',8)
  const seen=new Set()
  for(let round=1;round<=5;round++){
    const [left,right,theme]=pairs[r.deck.at(-1)]
    assert.ok(questions[theme].includes(r.question))
    assert.ok(!seen.has(r.question))
    seen.add(r.question)
    const active=r.players.filter(p=>p.active)
    for(const player of active){
      const v=view(r,player.id)
      assert.equal(v.question,r.question)
      assert.equal(v.topic,player.id===r.fake?left:right)
      assert.ok(!('usedQuestions' in v))
    }
    submitClues(r)
    lockAll(r,active.find(p=>p.id!==r.fake).id,1000+round)
  }
  assert.equal(r.phase,'intermission')
  assert.equal(new Set(r.deck).size,5)
  act(r,r.host,{type:'continue',turn:r.turn},2000)
  assert.equal(r.question,[...seen][0])
})

test('guided mode sends a common question with distinct private topics',()=>{
  const r=match(3,'question')
  const question=view(r,r.fake).question
  assert.ok(question.length>0)
  assert.ok(r.players.every(p=>view(r,p.id).question===question))
  for(const p of r.players)act(r,p.id,{type:'submit',turn:r.turn,text:'Shared answer'},2500)
  assert.equal(r.phase,'vote')
  assert.equal(r.deadline,0)
  lockAll(r,r.players.find(p=>p.id!==r.fake).id,3000)
  assert.notEqual(r.question,question)
  assert.equal(r.phase,'write')
})

for(const mode of ['free','question']){
  test(mode+' clues: a tied lead opens a fresh ballot restricted to the leaders',()=>{
    const r=match(1,mode)
    submitClues(r)
    const turn=r.turn
    for(const [id,target] of Object.entries(['1','0','0','1'])){
      act(r,id,{type:'vote',turn,target},40000)
    }
    assert.equal(r.phase,'vote')
    assert.equal(r.step,1)
    assert.ok(r.players.every(p=>p.active))
    const v=view(structuredClone(r),'2')
    assert.deepEqual(v.runoffCandidates,['0','1'])
    assert.equal(v.voteCount,0)
    assert.equal(v.myVote,'')
    assert.equal(v.deadline,0)
    assert.throws(()=>act(r,'2',{type:'vote',turn,target:'1'},41000),/phase/)
    assert.throws(()=>act(r,'2',{type:'vote',turn:r.turn,target:'3'},41000),/tied player/)
    assert.throws(()=>act(r,'0',{type:'vote',turn:r.turn,target:'0'},41000),/another active/)
    for(const [id,target] of Object.entries(['1','0','1','1'])){
      assert.equal(r.phase,'vote')
      act(r,id,{type:'vote',turn:r.turn,target},42000)
    }
    assert.equal(r.lastVote.eliminated,'1')
    assert.equal(r.phase,'intermission')
    assert.deepEqual(view(r,'2').runoffCandidates,[])
  })
}

test('the surviving fake wins immediately after two real players are eliminated',()=>{
  const r=match(5)
  for(let i=0;i<2;i++){
    submitClues(r)
    lockAll(r,r.players.find(p=>p.active && p.id!==r.fake).id,100000+i*100000)
  }
  assert.equal(r.step,2)
  assert.equal(r.phase,'intermission')
  assert.equal(r.players.filter(p=>p.active).length,2)
  assert.match(r.result,/final two/)
  assert.equal(r.scores[r.fake],100)
  assert.equal(Object.values(r.scores).reduce((a,b)=>a+b,0),100)
  assert.equal(r.deadline,0)
  assert.equal(r.lastVote.rows.filter(row=>row.votedFor).length,3)
  assert.throws(()=>act(r,r.fake,{type:'vote',turn:r.turn,target:'0'},250000))
})

test('catching the fake with three active players rewards the correct voters',()=>{
  const r=match(5)
  submitClues(r)
  lockAll(r,r.players.find(p=>p.id!==r.fake).id,35000)
  submitClues(r)
  lockAll(r,r.fake,70000)
  assert.equal(r.phase,'intermission')
  assert.match(r.result,/caught/)
  assert.equal(r.scores[r.fake],0)
  assert.deepEqual(r.players.filter(p=>p.active).map(p=>r.scores[p.id]),[100,100])
})

for(const phase of ['write','vote']){
  test('a departure during '+phase+' ends the game when the replacement fake reaches the final two',()=>{
    const r=match(5)
    submitClues(r)
    lockAll(r,r.players.find(p=>p.id!==r.fake).id,35000)
    if(phase==='vote')submitClues(r)
    const formerFake=r.fake
    depart(r,formerFake,70000)
    assert.equal(r.phase,'intermission')
    assert.notEqual(r.fake,formerFake)
    assert.equal(r.scores[formerFake],0)
    assert.equal(r.scores[r.fake],100)
    depart(r,formerFake,71000)
    assert.equal(r.scores[r.fake],100)
  })
}

function runoffWithSpectator() {
  const r=match(5)
  const spectator={id:'4',name:'Player 4',credential:'',avatar:'chintu',active:true,ready:false}
  admit(r,spectator)
  submitClues(r)
  lockAll(r,spectator.id,35000)
  submitClues(r)
  assert.throws(()=>act(r,'4',{type:'vote',turn:r.turn,target:'0'},70000),/Spectators/)
  for(const [id,target] of Object.entries(['1','0','0','1'])){
    act(r,id,{type:'vote',turn:r.turn,target},70000)
  }
  assert.deepEqual(r.runoffCandidates,['0','1'])
  return {r,spectator}
}
test('a runoff waits for the eliminated spectator and counts their deciding vote',()=>{
  const {r}=runoffWithSpectator()
  const turn=r.turn
  for(const [id,target] of Object.entries(['1','0','0','1'])){
    act(r,id,{type:'vote',turn,target},71000)
  }
  assert.equal(r.phase,'vote')
  assert.equal(view(r,'4').voteCount,4)
  assert.equal(view(r,'4').topic,'')
  assert.throws(()=>act(r,'4',{type:'vote',turn,target:'2'},72000),/tied player/)
  act(r,'4',{type:'vote',turn,target:'0'},72000)
  assert.equal(r.lastVote.eliminated,'0')
  assert.equal(r.lastVote.rows.find(row=>row.id==='0').received,3)
  assert.deepEqual(r.lastVote.rows.find(row=>row.id==='4'),{id:'4',eligible:true,votedFor:'0',received:0})
})

test('a returning spectator retains their locked runoff vote and a departed spectator leaves the quorum',()=>{
  const {r,spectator}=runoffWithSpectator()
  const turn=r.turn
  act(r,'4',{type:'vote',turn,target:'0'},71000)
  depart(r,'4',72000)
  admit(r,spectator)
  assert.equal(view(r,'4').myVote,'0')
  assert.throws(()=>act(r,'4',{type:'vote',turn,target:'1'},73000),/locked/)
  depart(r,'4',74000)
  assert.throws(()=>act(r,'4',{type:'vote',turn,target:'0'},75000),/left/)
  for(const [id,target] of Object.entries(['1','0','0','1'])){
    act(r,id,{type:'vote',turn,target},76000)
  }
  assert.match(r.news,/Tie broken by draw/)
  assert.equal(r.lastVote.rows.length,4)
})

test('leaving releases the seat and hands the same private topic to exactly one remaining player',()=>{
  const r=match(3)
  r.fake='0'
  const old=r.players[0]
  const topic=view(r,old.id).topic
  r.scores={[old.id]:100}
  act(r,old.id,{turn:r.turn,type:'submit',text:'My clue'},2000)
  depart(r,old.id,3000)
  assert.equal(occupants(r).length,3)
  assert.notEqual(r.fake,old.id)
  assert.equal(view(r,r.fake).topic,topic)
  assert.equal(view(r,old.id).topic,'')
  const replacement=r.fake
  admit(r,old)
  assert.equal(view(r,old.id).role,'Real Expert')
  assert.equal(r.fake,replacement)
  assert.equal(view(r,old.id).scores[old.id],100)
  assert.equal(r.board[0].entries.filter(e=>e.id===old.id).length,1)
  assert.ok(r.board[0].entries.find(e=>e.id===old.id).locked)
})

test('late joiners can write and a returning eliminated member remains a spectator',()=>{
  const r=match(3), newcomer={id:'new',credential:'new',name:'New',avatar:'golu',ready:false,active:true}
  admit(r,newcomer)
  assert.equal(r.board[0].entries.at(-1).id,'new')
  assert.throws(()=>act(r,'new',{turn:r.turn,type:'submit',text:'New clue'},2500),/your clue turn/)
  submitClues(r)
  lockAll(r,'new',35000)
  depart(r,'new',36000);admit(r,newcomer)
  assert.equal(view(r,'new').role,'')
  assert.equal(newcomer.active,false)
})

test('leaving a runoff frees votes and host permissions without deadlocking the ballot',()=>{
  const r=match(3)
  submitClues(r)
  for(const [id,target] of Object.entries(['1','0','0','1']))act(r,id,{turn:r.turn,type:'vote',target},35000)
  act(r,'2',{turn:r.turn,type:'vote',target:'0'},36000)
  depart(r,'0',37000)
  assert.equal(r.host,'1')
  assert.equal(r.phase,'vote')
  assert.deepEqual(view(r,'2').runoffCandidates,[])
  assert.equal(view(r,'2').voteCount,0)
  lockAll(r,r.fake,38000)
  assert.equal(r.phase,'intermission')
})

test('a returning identity needs a free seat and cannot displace a new occupant',()=>{
  const r=match(3)
  const seat=id=>({id,name:'Guest '+id,avatar:'billi',credential:'',active:true,ready:false})
  for(const id of ['4','5','6','7'])admit(r,seat(id))
  const returning=r.players[0]
  depart(r,returning.id,2000)
  admit(r,seat('8'))
  assert.equal(occupants(r).length,8)
  assert.throws(()=>admit(r,returning),/full/)
  depart(r,'8',3000)
  admit(r,returning)
  assert.equal(occupants(r).length,8)
  assert.equal(occupants(r).filter(p=>p.id===returning.id).length,1)
})

test('drawing mode relays the current artist live and persists only submission status',()=>{
  const r=match(1,'draw')
  const relay=new DrawingRelay()
  const key=crypto.randomUUID()
  const stroke={tool:'Pen',color:'#216abc',width:4,points:[1,10,30,42]}
  const cmd={turn:r.turn,key,stroke}
  const initial=JSON.stringify(r)
  relay.update(r,'0',cmd,2000)
  assert.throws(()=>relay.update(r,'1',cmd,2100),/closed/)
  assert.equal(relay.state.artist,'0')
  assert.deepEqual(relay.state.sketches['0'][key],stroke)
  assert.equal(JSON.stringify(r),initial)
  assert.throws(()=>relay.update(r,'0',{...cmd,stroke:{...stroke,points:[-1,2]}},2200),/Invalid/)
  assert.throws(()=>act(r,'0',{type:'draft',turn:r.turn,text:'written clue'},2200),/drawing pad/)
  act(r,'0',{type:'lock_drawing',turn:r.turn},2400)
  assert.throws(()=>relay.update(r,'0',cmd,2450),/closed/)
  assert.deepEqual(relay.state.sketches,{})
  relay.update(r,'1',{...cmd,turn:r.turn},2475)
  assert.equal(relay.state.artist,'1')
  for(const p of r.players.slice(1))act(r,p.id,{type:'lock_drawing',turn:r.turn},2500)
  assert.equal(r.phase,'vote')
  assert.ok(r.board[0].entries.every(e=>e.locked && e.text===''))
  relay.sync(r)
  assert.deepEqual(relay.state.sketches,{})
  assert.throws(()=>relay.update(r,'1',cmd,2600),/closed/)
})

test('drawing packets require an active drawing-mode seat, the current turn and an open timer',()=>{
  const r=match(1,'free'),relay=new DrawingRelay()
  const cmd={turn:r.turn,key:crypto.randomUUID(),stroke:{tool:'Ellipse',color:'#a100ff',width:8,points:[10,20,40,60]}}
  assert.throws(()=>relay.update(r,'0',cmd,2200),/closed/)
  r.mode='draw'
  assert.throws(()=>relay.update(r,'unknown',cmd,2200),/closed/)
  assert.throws(()=>relay.update(r,'0',{...cmd,turn:r.turn-1},2200),/closed/)
  assert.throws(()=>relay.update(r,'0',cmd,r.deadline),/closed/)
  relay.update(r,'0',cmd,2300)
  depart(r,'0',2400);relay.sync(r)
  assert.deepEqual(relay.state.sketches,{})
  assert.throws(()=>relay.update(r,'0',cmd,2450),/closed/)
})
