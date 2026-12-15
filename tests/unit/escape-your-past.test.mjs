import test from 'node:test'
import assert from 'node:assert/strict'
import { Run } from '../../src/games/escape-your-past/simulation.ts'
import { Track, contact, move, hits } from '../../src/games/escape-your-past/tracks.ts'
import { Replay } from '../../src/games/escape-your-past/replay.ts'
import { shuffle, safeDiamond } from '../../src/games/escape-your-past/placement.ts'
import { challengePath, compare, parseChallenge, seconds } from '../../src/games/escape-your-past/challenge.ts'

const idle = {x:0,y:0}, right = {x:1,y:0}, down = {x:0,y:1}
const at = (x,y) => ({x,y})

test('an idle player sees a full second of warning before ghost contact at ten seconds',()=>{
  const run = new Run(12345)
  assert.deepEqual(run.diamond,at(336,408))
  for (let i=1;i<=600;i++) {
    const f=run.step(idle)
    assert.equal(f.warnings.length,Number(i>=540 && i<600))
    assert.equal(f.ghosts.length,Number(i===600))
    assert.equal(f.killer,undefined)
  }
  const end=run.step(idle)
  assert.equal(end.killer,0)
  assert.equal(end.tick,600)
  assert.deepEqual(run.step(right),end)
})

test('a ghost repeats each sample of a turn at the original speed',()=>{
  const run=new Run(4)
  const samples=[run.player]
  for (let i=0;i<600;i++) samples.push(run.step(i<40?right:down).player)
  for (let i=1;i<=90;i++) {
    const {x,y}=run.step(idle).ghosts[0]
    assert.deepEqual({x,y},samples[i])
  }
})

test('a loop jump never sweeps through the arena',()=>{
  const track=new Track()
  track.put(599,at(11,0))
  track.put(600,at(10,0))
  track.put(0,at(590,0))
  track.put(1,at(589,0))
  const player=at(300,0)
  assert(!hits([track],599,player,player,24))
  assert(!hits([track],600,player,player,24))
})

test('only the six most recent recordings survive at seventy seconds',()=>{
  const run=new Run(1)
  // Split the square into eight stops. Each ten-second period moves to a
  // different edge while older paths repeat in phase, away from the player.
  const stops = [[530,300],[530,530],[300,530],[70,530],[70,300],[70,70],[300,70]]
  for (const [x,y] of stops) {
    for(let i=0;i<600;i++) {
      const p=run.player
      run.step(at((x-p.x)/3,(y-p.y)/3))
    }
    assert.equal(run.killer,undefined)
  }
  assert.equal(run.ticks,4200)
  assert.deepEqual(run.tracks.map(t=>t.start),[600,1200,1800,2400,3000,3600])
  assert.equal(run.recording.start,4200)
})

test('a tangent contact counts, a visible gap is safe and fast crossings count',()=>{
  assert.equal(contact(at(-3,24),at(3,24),idle,idle,24),.5)
  assert.equal(contact(at(-3,24.01),at(3,24.01),idle,idle,24),Infinity)
  assert.equal(contact(at(-25,0),at(25,0),at(25,0),at(-25,0),24),.26)
  const p=move(idle,at(-1,-1))
  assert.deepEqual(p,at(12,12))
  const q=move(at(80,80),at(1,1))
  assert(Math.abs(Math.hypot(q.x-80,q.y-80)-3)<1e-8)
})

test('a pickup awards ten points once and death wins a simultaneous contact',()=>{
  const run=new Run(12)
  run.diamond=run.player
  assert.equal(run.step(idle).points,10)
  assert.equal(run.step(idle).points,10)
  while (run.ticks<600) run.step(idle)
  run.diamond=run.player
  assert.equal(run.step(idle).points,10)
  assert.equal(run.killer,0)
})

test('seeded candidates exclude nearby, previous and dangerous cells',()=>{
  const track=new Track()
  const player=at(300,300)
  const old=at(150,150), unsafe=at(300,400)
  for (let i=0;i<=600;i++) track.put(i,unsafe)
  assert.equal(safeDiamond([player,old,unsafe],old,player,0,[track],new Track()),null)
  for (let seed=0;seed<60;seed++) {
    const a=new Run(seed), b=new Run(seed)
    assert.deepEqual(a.diamond,b.diamond)
    assert(Math.hypot(a.diamond.x-300,a.diamond.y-300)>72)
    assert.equal(shuffle(seed).order.length,64)
    for(let i=0;i<150;i++) {
      const direction = i<60 ? down : right
      a.step(direction)
      b.step(direction)
    }
    assert.deepEqual(a.frame(),b.frame())
  }
})

test('replay is bounded to five seconds and retains contact without duplicating the last tick',()=>{
  const replay=new Replay()
  for(let tick=0;tick<=2844;tick++) replay.push({tick})
  replay.push({tick:2844,killer:1644})
  assert.equal(replay.read().length,301)
  assert.equal(replay.read()[0].tick,2544)
  assert.equal(seconds(replay.read().at(-1).killer),'27.40')
  assert.equal(seconds(2844),'47.40')
})

test('links round-trip a target, reject malformed inputs and compare time before diamonds',()=>{
  const target={ticks:2844,points:90}
  const url=new URL(challengePath(12345,target),'https://example.com')
  assert.deepEqual(parseChallenge(url.search),{seed:12345,target})
  for(const search of ['v=2&seed=1','v=1&seed=-1','v=1&seed=0&seed=1','v=1&seed=4294967296','v=1&seed=1.5']) {
    assert(parseChallenge(search).notice)
  }
  for(const extra of ['t=5&n=0','n=1','t=700&n=900','t=700&n=3&n=4']) {
    const c=parseChallenge('v=1&seed=0&'+extra)
    assert.equal(c.seed,0)
    assert.equal(c.target,undefined)
  }
  assert(compare(target,{ticks:2843,points:1000})>0)
  assert(compare(target,{ticks:2844,points:100})<0)
  assert.equal(compare(target,target),0)
})
