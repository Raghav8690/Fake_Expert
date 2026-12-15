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
  assert.deepEqual(run.diamonds[0],at(336,408))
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
  // different edge while older paths loop away from the player.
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
  assert.deepEqual(p,at(16,16))
  const q=move(at(80,80),at(1,1))
  assert(Math.abs(Math.hypot(q.x-80,q.y-80)-3)<1e-8)
})

test('a pickup awards ten points once and death wins a simultaneous contact',()=>{
  const run=new Run(12)
  run.diamonds=[run.player]
  assert.equal(run.step(idle).points,10)
  assert.equal(run.step(idle).points,10)
  while (run.ticks<600) run.step(idle)
  run.diamonds=[run.player]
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
    assert.deepEqual(a.diamonds,b.diamonds)
    assert(Math.hypot(a.diamonds[0].x-300,a.diamonds[0].y-300)>72)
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
  replay.push({tick:2844,killer:1542})
  assert.equal(replay.read().length,301)
  assert.equal(replay.read()[0].tick,2544)
  assert.equal(seconds(replay.read().at(-1).killer),'25.70')
  assert.equal(seconds(2844),'47.40')
})

test('links round-trip a target, reject malformed inputs and compare time before diamonds',()=>{
  const target={ticks:2844,points:90}
  const url=new URL(challengePath(12345,target),'https://example.com')
  assert.deepEqual(parseChallenge(url.search),{seed:12345,target})
  for(const search of ['v=3&seed=1','v=2&seed=-1','v=2&seed=0&seed=1','v=2&seed=4294967296','v=2&seed=1.5']) {
    assert(parseChallenge(search).notice)
  }
  for(const extra of ['t=5&n=0','n=1','t=700&n=900','t=700&n=3&n=4']) {
    const c=parseChallenge('v=2&seed=0&'+extra)
    assert.equal(c.seed,0)
    assert.equal(c.target,undefined)
  }
  assert(compare(target,{ticks:2843,points:1000})>0)
  assert(compare(target,{ticks:2844,points:100})<0)
  assert.equal(compare(target,target),0)
})

test('new ghosts slow all live recordings without cutting off their last turn',()=>{
  const first = new Track()
  const second = new Track()
  second.start=600
  assert.equal(first.phase(1199),599)
  assert.equal(first.phase(1200),0)
  assert.equal(first.phase(1300),96)
  assert.equal(second.phase(1300),96)
  assert.equal(first.phase(1800),576)
  assert.equal(first.phase(1826),599)
  assert.equal(first.phase(1827),0)
  assert.equal(first.phase(3700)-first.phase(3600),80)
})

test('a catch identifies the original move even after playback slows and wraps',()=>{
  const run = new Run(23)
  const track = new Track()
  track.start = 1200
  track.put(342, run.player)
  run.ticks = 2844
  run.tracks = [track]
  const result = run.step(idle)
  assert.equal(seconds(result.tick),'47.40')
  assert.equal(seconds(result.killer),'25.70')
})

test('the same route spawns the same powers and keeps them separate from barriers and gems',()=>{
  function walk() {
    const run=new Run(12345)
    const frames=[]
    for(const [x,y] of [[530,300],[530,530],[300,530],[70,530],[70,300],[70,70]]) {
      for(let i=0;i<600;i++) run.step(at((x-run.player.x)/3,(y-run.player.y)/3))
      const f=run.frame()
      assert.equal(f.killer,undefined)
      const objects=[...f.blocks,...f.diamonds,f.power]
      assert.equal(new Set(objects.map(p=>p.x+','+p.y)).size,objects.length)
      frames.push(f)
    }
    return frames
  }
  const frames=walk()
  assert.deepEqual(frames,walk())
  assert.deepEqual(frames.map(f=>f.power.kind),['vanish','rush','vanish','rush','vanish','rush'])
  assert.deepEqual(frames.map(f=>f.blocks.length),[0,1,2,3,4,4])
  assert.deepEqual(frames.map(f=>f.diamonds.length),[3,3,4,4,5,5])
})

test('invisibility lets a player pass through a ghost for exactly five seconds',()=>{
  const run=new Run(123)
  for(let i=0;i<599;i++) run.step(idle)
  run.power={...run.player,kind:'vanish'}
  const start=run.step(idle)
  assert.equal(start.vanish,300)
  for(let i=0;i<300;i++) assert.equal(run.step(idle).killer,undefined)
  assert.equal(run.frame().vanish,0)
  assert.equal(run.step(idle).tick,900)
  assert.equal(run.killer,300)
})

test('Diamond Rush adds three gems for eight seconds without rewriting earlier frames',()=>{
  const run=new Run(12345)
  run.power={...run.player,kind:'rush'}
  const before=run.frame()
  const pickup=run.step(idle)
  assert.equal(pickup.rush,480)
  assert.equal(pickup.power,null)
  for(let i=0;i<480;i++) run.step(idle)
  assert.equal(run.frame().rush,0)
  assert.equal(run.frame().diamonds.length,2)
  assert.equal(pickup.diamonds.length,5)
  assert.equal(before.diamonds.length,2)
})

test('barriers let you slide along the edge but block movement toward the centre',()=>{
  const start=at(266,300), blocks=[at(300,300)]
  assert.deepEqual(move(start,right,blocks),start)
  const end=move(start,at(1,1),blocks)
  assert.equal(end.x,start.x)
  assert(end.y>start.y)
})

test('a classic link keeps the seed without using an old result under the new rules',()=>{
  const legacy=parseChallenge('?v=1&seed=23&t=2000&n=6')
  assert.equal(legacy.seed,23)
  assert(legacy.notice)
  assert.equal(legacy.target,undefined)
})
