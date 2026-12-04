import assert from 'node:assert/strict'
import test from 'node:test'
import {act,expirePhase,room,view} from '../../worker/game/private-match.ts'

function match(rounds=1,mode='free') {
  const r=room(1000)
  r.host='0'
  r.players=Array.from({length:4},(_,i)=>({id:String(i),name:'Player '+i,avatar:'chintu',credential:'private',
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

function lockAll(r,target,now) {
  const eligible=r.players.filter(p=>p.active)
  const turn=r.turn
  for(const p of eligible){
    const choice=p.id===target?eligible.find(x=>x.id!==target).id:target
    act(r,p.id,{type:'vote',turn,target:choice},now)
  }
}

test('only writing has a deadline; every eligible ballot is required each round',()=>{
  const r=match(3)
  assert.equal(r.deadline,31000)
  act(r,'1',{type:'draft',text:'Working clue',turn:r.turn},2000)
  expirePhase(r,31000)
  assert.equal(r.phase,'vote')
  assert.equal(r.deadline,0)
  assert.equal(r.board[0].entries[1].text,'Working clue')
  const target=r.players.find(p=>p.id!==r.fake).id
  for(const p of r.players.filter(p=>p.id!==target)){
    act(r,p.id,{type:'vote',turn:r.turn,target},40000)
    assert.throws(()=>act(r,p.id,{type:'vote',turn:r.turn,target},41000),/locked/)
  }
  expirePhase(r,300000)
  assert.equal(r.phase,'vote')
  assert.deepEqual(view(r,target).lockedVoters.length,3)
  assert.equal(view(r,target).lastVote,null)
  act(r,target,{type:'vote',turn:r.turn,target:r.fake},300001)
  assert.equal(r.phase,'write')
  assert.equal(r.step,2)
  assert.equal(r.deadline,330001)
  assert.equal(r.lastVote.eliminated,target)
  assert.equal(view(r,target).topic,'')
  assert.throws(()=>act(r,target,{type:'draft',turn:r.turn,text:'late'},310000),/Spectators/)
})

test('escape awards, continuation, capture awards and final manual stop',()=>{
  const r=match()
  const host=r.host
  const first=r.fake
  expirePhase(r,r.deadline)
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
  expirePhase(r,r.deadline)
  lockAll(r,r.fake,75000)
  assert.equal(r.phase,'intermission')
  for(const p of r.players)assert.equal(r.scores[p.id],totals[p.id]+(p.id===r.fake?0:100))
  act(r,host,{type:'finish',turn:r.turn},76000)
  assert.equal(r.phase,'ended')
  assert.throws(()=>act(r,host,{type:'continue',turn:r.turn},77000))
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
    expirePhase(r,r.deadline)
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

test('a final-two tie holds a runoff before drawing between the two remaining players',()=>{
  const r=match(5)
  for(let i=0;i<3;i++){
    expirePhase(r,r.deadline)
    lockAll(r,r.players.find(p=>p.active && p.id!==r.fake).id,100000+i*100000)
  }
  assert.equal(r.step,3)
  assert.equal(r.phase,'vote')
  assert.equal(r.runoffCandidates.length,2)
  lockAll(r,r.fake,400000)
  assert.equal(r.phase,'intermission')
  assert.equal(r.players.filter(p=>p.active).length,1)
  assert.match(r.news,/Tie broken by draw/)
  assert.deepEqual(r.lastVote.rows.filter(row=>row.eligible).map(row=>row.received),[1,1])
})
