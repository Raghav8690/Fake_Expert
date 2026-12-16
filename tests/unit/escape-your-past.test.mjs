import test from 'node:test'
import assert from 'node:assert/strict'
import { Run } from '../../src/games/escape-your-past/simulation.ts'
import { BLOCK, HEIGHT, RADIUS, WIDTH, Track, contact, move, hits } from '../../src/games/escape-your-past/tracks.ts'
import { Replay } from '../../src/games/escape-your-past/replay.ts'
import { connected, TILE, shuffle, safeDiamond } from '../../src/games/escape-your-past/placement.ts'
import { challengePath, compare, parseChallenge, seconds } from '../../src/games/escape-your-past/challenge.ts'

import { boards, BOOST, CLEAR, TARGET, WARP, pace, theme } from '../../src/games/escape-your-past/boards.ts'

const stops = [[48,480],[48,880],[300,912],[552,912],[552,480],[552,48],[300,48]]
const idle = {x:0,y:0}, right = {x:1,y:0}, down = {x:0,y:1}
const at = (x,y) => ({x,y})

test('an idle player sees a full second of warning before ghost contact at ten seconds',()=>{
  const run = new Run(12345)
  assert.deepEqual(run.diamonds[0],at(336,552))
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
  // Near the goal, the ghost limit has risen to six.
  run.collected=92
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
    assert(Math.hypot(a.diamonds[0].x-300,a.diamonds[0].y-480)>72)
    assert.equal(shuffle(seed).order.length,104)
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
  for(const search of ['v=5&seed=1','v=4&seed=-1','v=4&seed=0&seed=1','v=4&seed=4294967296','v=4&seed=1.5']) {
    assert(parseChallenge(search).notice)
  }
  for(const extra of ['t=5&n=0','n=1','t=700&n=900','t=700&n=3&n=4']) {
    const c=parseChallenge('v=4&seed=0&'+extra)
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
    const run=new Run(1)
    const frames=[]
    for(const [x,y] of stops.slice(0,6)) {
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
  assert.deepEqual(frames.map(f=>f.blocks.length),[1,1,1,1,1,1])
  assert.deepEqual(frames.map(f=>f.diamonds.length),[10,10,10,10,10,10])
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
  assert.equal(run.frame().diamonds.length,10)
  assert.equal(pickup.diamonds.length,13)
  assert.equal(before.diamonds.length,10)
})

test('barriers let you slide along the edge but block movement toward the centre',()=>{
  const start=at(300-BLOCK-RADIUS,300), blocks=[at(300,300)]
  assert.deepEqual(move(start,right,blocks),start)
  const end=move(start,at(1,1),blocks)
  assert.equal(end.x,start.x)
  assert(end.y>start.y)
})

test('a classic link keeps the seed without using an old result under the new rules',()=>{
  for(const version of [1,2,3]) {
    const legacy=parseChallenge('?v='+version+'&seed=23&t=2000&n=6')
    assert.equal(legacy.seed,23)
    assert(legacy.notice)
    assert.equal(legacy.target,undefined)
  }
})

test('diamond progress makes late waves harder, while waiting never opens a gate',()=>{
  const stages=[0,20,40,60,80,92].map(count=>pace(0,count))
  assert.deepEqual(stages.map(s=>s.gems),[10,9,8,7,6,6])
  assert.deepEqual(stages.map(s=>s.ghosts),[1,2,3,4,5,6])
  for(let i=1;i<stages.length;i++) {
    assert(stages[i].blocks>=stages[i-1].blocks)
    assert(stages[i].refill>=stages[i-1].refill)
    assert(stages[i].blockDelay<=stages[i-1].blockDelay)
  }
  const r=new Run(1)
  for(const [x,y] of stops) {
    for(let j=0;j<600;j++) r.step(at((x-r.player.x)/3,(y-r.player.y)/3))
    assert.equal(r.tracks.length,1)
    assert.equal(r.tunnel,null)
    assert.equal(r.blocks.length,1)
  }
  assert.equal(r.ticks,4200)
})

test('permanent drops leave connected lanes and only diamond 100 opens a random edge',()=>{
  const sides = new Set()
  for(let seed=0;seed<20;seed++){
    const r=new Run(seed)
    let previous=r.frame()
    // Feed a pickup every half second while taking the outer lane.
    for(let i=0;i<3000;i++){
      const [x,y]=stops[Math.floor(i/600)]
      if (i%30===29) r.diamonds=[r.player]
      else r.diamonds=[]
      const f=r.step(at((x-r.player.x)/3,(y-r.player.y)/3))
      if (f.blocks!==previous.blocks) {
        assert.deepEqual(f.blocks.slice(0,-1),previous.blocks)
        assert.equal(f.blocks.length,previous.blocks.length+1)
        assert(connected(f.blocks,0))
        assert(f.blocks.every(p=>p.x>TILE && p.y>TILE && p.x<WIDTH-TILE && p.y<HEIGHT-TILE))
      }
      if(f.age<CLEAR) assert.equal(f.blocks.length,0)
      assert.equal(Boolean(f.tunnel),f.collected===TARGET)
      previous=f
    }
    assert.equal(r.killer,undefined)
    assert.equal(r.points,TARGET*10)
    assert(r.blocks.length>1 && r.blocks.length<=12)
    const {x,y}=r.tunnel
    sides.add([x,y,WIDTH-x,HEIGHT-y].indexOf(31))
    assert(Math.hypot(x-r.player.x,y-r.player.y)>100)
  }
  assert.deepEqual(sides,new Set([0,1,2,3]))
  assert(!connected([at(120,192),at(264,192),at(192,120),at(192,264)],0))
})

test('walking through the tunnel freezes the clock, clears ghosts and correctly timestamps a later catch',()=>{
  const r=new Run(2)
  for(const [x,y] of stops.slice(0,2)){
    for(let j=0;j<600;j++)r.step(at((x-r.player.x)/3,(y-r.player.y)/3))
  }
  r.collected=TARGET-1
  r.points=r.collected*10
  r.diamonds=[r.player]
  r.step(idle)
  for(let j=0;j<300 && !r.frame().warp && r.killer===undefined;j++){
    r.step(at(r.tunnel.x-r.player.x,r.tunnel.y-r.player.y),true)
  }
  const before=r.frame()
  assert.equal(before.warp,1)
  assert(before.blocks.length && before.ghosts.length)
  assert(before.points>0)
  for(let i=1;i<WARP;i++) {
    const f=r.step(right)
    assert.equal(f.warp,i+1)
    assert.equal(f.tick,before.tick)
    assert.equal(f.player,before.player)
  }
  for(let i=0;i<CLEAR;i++) {
    const f=r.step(idle)
    assert.equal(f.age,i)
    assert.equal(f.level,1)
    assert.equal(f.warp,0)
    assert.equal(f.tick,before.tick+i)
    assert.equal(f.points,before.points)
    assert.deepEqual(f.player,at(300,480))
    assert.equal(f.ghosts.length+f.blocks.length+f.diamonds.length,0)
    assert(!f.power && !f.tunnel && !f.inset)
  }
  const spawn=r.step(idle)
  assert.equal(spawn.collected,0)
  assert.equal(spawn.diamonds.length,10)
  assert(r.step(idle).inset>0)
  while (r.ticks<before.tick+600 && r.killer===undefined) r.step(idle)
  const end=r.step(idle)
  assert.equal(end.tick,before.tick+600)
  assert.equal(end.killer,before.tick)
  assert.equal(end.ghosts[0].start,end.culprit)
  assert.equal(end.culprit,end.killer)
  assert.equal(before.level,0)
  assert(before.blocks.length>0)
})

test('ice carries momentum and crosswinds give advance warning before pushing the player',()=>{
  const ice=new Run(9)
  ice.level=2
  for(let i=0;i<CLEAR;i++) ice.step(idle)
  const start=ice.step(right)
  const slide=ice.step(idle)
  assert(start.player.x>300 && start.player.x<303)
  assert(slide.player.x>start.player.x)
  const gust=new Run(9)
  gust.level=3
  for(let i=0;i<CLEAR+90;i++) gust.step(idle)
  assert.equal(gust.frame().wind.active,false)
  for(let i=0;i<75;i++) gust.step(idle)
  assert.deepEqual(gust.player,at(300,480))
  assert.equal(gust.frame().wind.active,true)
  assert(gust.step(idle).player.x>300)
  assert(gust.step(at(-1,0)).player.x<300)
})

test('a continuous run resets each board goal and preserves points into the faster second circuit',()=>{
  const r=new Run(0)
  for(let level=0;level<boards.length;level++) {
    const limit=theme(level).rings*TILE
    assert.equal(r.level,level)
    assert.equal(r.frame().collected,0)
    assert.equal(r.frame().age,0)
    if(level) for(let i=0;i<CLEAR;i++) r.step(idle)
    for(let i=0;i<TARGET;i++){
      r.diamonds=[r.player]
      const f=r.step(idle)
      assert.equal(f.collected,i+1)
      assert.equal(f.points,10*(level*TARGET+i+1))
      assert(f.inset<=limit)
    }
    assert(connected(r.blocks,limit))
    assert(r.blocks.every(b=>Math.min(b.x,b.y,WIDTH-b.x,HEIGHT-b.y)>TILE+limit))
    const gate=r.tunnel
    assert(gate)
    assert(Math.abs(Math.min(gate.x,gate.y,WIDTH-gate.x,HEIGHT-gate.y)-r.frame().inset-31)<1e-6)
    for(let i=0;i<420 && r.level===level;i++) {
      const f=r.step(at(gate.x-r.player.x,gate.y-r.player.y),true)
      assert.equal(f.killer,undefined)
      assert(f.player.x>=f.inset+RADIUS && f.player.y>=f.inset+RADIUS)
    }
    assert.equal(r.level,level+1)
  }
  assert.equal(theme(r.level),theme(0))
  assert(pace(r.level,80).blockDelay<pace(0,80).blockDelay)
})

test('boost increases speed only while held, normalizes diagonals and respects walls and ghost recordings',()=>{
  const r=new Run(77)
  const start=r.player
  const fast=r.step(at(1,1),true)
  assert(fast.boosting)
  assert(Math.abs(Math.hypot(fast.player.x-start.x,fast.player.y-start.y)-3*BOOST)<1e-6)
  const normal=r.step(right)
  assert(!normal.boosting)
  assert.equal(normal.player.x-fast.player.x,3)
  r.blocks=[{...at(normal.player.x+BLOCK+RADIUS+1,normal.player.y),born:0}]
  assert.equal(r.step(right,true).player.x,normal.player.x+1)
  for(let i=3;i<600;i++) r.step(down,true)
  const ghost=r.step(idle).ghosts[0]
  assert.deepEqual(at(ghost.x,ghost.y),fast.player)
})
