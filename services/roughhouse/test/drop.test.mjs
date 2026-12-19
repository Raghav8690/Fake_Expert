import assert from 'node:assert/strict'
import test from 'node:test'
import {setTimeout as delay} from 'node:timers/promises'
import {matchMaker} from '@colyseus/core'
import {Client, CloseCode} from '@colyseus/sdk'
import {DropWorld, physicsReady, tickRate} from '../dist/physics.js'
import {startServer} from '../dist/server.js'
import {carousel, lift, slide, toys} from '../dist/fairground.js'

test('the capsule falls and settles on the top of the box after 90 fixed steps', async t => {
  await physicsReady
  const world = new DropWorld()
  t.after(() => world.dispose())
  assert.equal(tickRate, 30)
  const initial = world.height
  world.step()
  world.reset()
  assert.ok(world.height < initial)
  assert.equal(world.drop, 1)
  while (world.tick < 90) world.step()
  assert.ok(Math.abs(world.height - 0.7) < 0.01)
  assert.ok(world.settled)
  world.reset()
  assert.equal(world.height, initial)
  assert.equal(world.drop, 2)
})

function walk(world, x, z, jump = false) {
  for (let i = 0; i < 90; i++) {
    const p = world.position
    world.drive(3*(x - p.x), 3*(z - p.z), jump && i === 0)
    world.step()
    if (i > 8 && Math.hypot(x - world.position.x, z - world.position.z) < .03 && world.settled) break
  }
  for (let i = 0; i < 9; i++) {
    world.drive(0, 0, false)
    world.step()
  }
  assert.ok(Math.hypot(x - world.position.x, z - world.position.z) < .1, 'reachable pad at ' + [x, z])
}

test('the rail stops a runner, jumps clear it and stale controls stop moving the toy', async t => {
  await physicsReady
  const world = new DropWorld()
  t.after(() => world.dispose())
  walk(world, 0, 0)
  world.drive(0, Number.NaN, false)
  world.step()
  assert.equal(world.position.z, 0)
  for (let i = 0; i < 33; i++) {
    world.drive(0, -1, false)
    world.step()
  }
  assert.ok(Math.abs(world.position.z + 3.33) < .03)
  walk(world, 0, -5.15, true)
  world.drive(1, 0, false)
  for (let i = 0; i < 30; i++) world.step()
  const stopped = world.position
  assert.ok(stopped.x > 1 && stopped.x < 2)
  for (let i = 0; i < 15; i++) world.step()
  assert.ok(Math.abs(stopped.x - world.position.x) < .01)
})

test('all four stars are reachable in one run and falling off the new edge resets the course', async t => {
  await physicsReady
  const world = new DropWorld()
  t.after(() => world.dispose())
  const go = (x,z,jump) => walk(world,x,z,jump)
  go(0,0)
  go(0,-2.25)
  go(0,-5.15,true)
  go(0,-7.2,true)
  assert.equal(world.stars, 1)
  go(-2.08,-8.45)
  go(-4.15,-8.45)
  go(-4.12,-3.05)
  go(-6.15,-3.05,true)
  go(-6.15,-4.9,true)
  go(-6.15,-6.87,true)
  assert.equal(world.stars, 3)
  go(-4.1,-6.87)
  go(-4.1,0)
  go(-1.45,3.4)
  go(-1.45,5.4,true)
  go(0,7.95,true)
  assert.equal(world.stars, 11)
  go(2.2,6.55)
  go(2.15,1.96)
  go(6.1,2.05)
  go(6.8,-1.9)
  go(6.65,-4.85,true)
  go(8.15,-6.55,true)
  go(9.45,-7.65,true)
  assert.equal(world.stars, 15)
  assert.equal(world.drop, 1)
  for (let i = 0; i < 70 && world.drop === 1; i++) {
    world.drive(1,0,false)
    world.step()
  }
  assert.equal(world.drop, 2)
  assert.equal(world.stars, 0)
  assert.equal(world.position.x, 0)
  assert.equal(world.position.z, 0)
})

async function startCourse(t) {
  await physicsReady
  const world = new DropWorld()
  t.after(() => world.dispose())
  walk(world, 0, 0)
  return world
}

test('a nearby toy can be picked up, put down, carried and thrown off the edge for a timed return', async t => {
  const world = await startCourse(t)
  const use = (action, id = 0) => world.props.use({action, id, yaw: Math.PI/2, pitch: 0})
  assert.equal(world.props.nearby, 0)
  use('pick', 3)
  assert.equal(world.props.held, null)
  use('pick')
  use('pick')
  assert.equal(world.props.held, 0)
  assert.equal(world.props.poses()[0], null)
  world.step()
  use('put')
  for (let i=0; i<25; i++) world.step()
  assert.equal(world.props.held, null)
  assert.equal(world.props.nearby, 0)
  use('pick')
  walk(world, -4.12, 0)
  walk(world, -4.12, -9.3)
  walk(world, -9.5, -9.35)
  assert.equal(world.props.held, 0)
  use('throw')
  assert.equal(world.props.held, null)
  for (let i=0; i<16; i++) world.step()
  assert.ok(world.props.poses()[0][0] < -12)
  for (let i=0; i<60 && world.props.poses()[0]; i++) world.step()
  assert.equal(world.props.poses()[0], null)
  for (let i=0; i<89; i++) world.step()
  assert.equal(world.props.poses()[0], null)
  world.step()
  assert.ok(Math.abs(world.props.poses()[0][0] - toys[0].x) < .01)
})

test('cushions and the plush can be held, thrown and restored on reset', async t => {
  const world = await startCourse(t)
  for (const id of [1, 2]) {
    const {x,z}=toys[id]
    walk(world, x*.65, z*.65)
    assert.equal(world.props.nearby,id)
    const input={id,yaw:0,pitch:.26}
    world.props.use({...input,action:'pick'})
    world.step()
    assert.equal(world.props.held,id)
    world.props.use({...input,action:'throw'})
    for(let i=0;i<10;i++) world.step()
    assert.ok(world.props.poses()[id][2] < world.position.z-1.8)
    world.reset()
    walk(world,0,0)
    assert.ok(Math.abs(world.props.poses()[id][2]-z)<.03)
  }
})

test('the castle steps lead to the slide and a second staircase reaches the crown', async t => {
  const world=await startCourse(t)
  const go=(x,z,jump)=>walk(world,x,z,jump)
  function balcony(){
    go(3.96,-2.1)
    go(4.02,-7.7)
    go(6.46,-8.95)
    go(6.46,-10.7,true)
    go(6.46,-12.25,true)
    go(6.45,-14.11,true)
    go(slide.x,-14.23)
    assert.ok(Math.abs(world.height-slide.top-.7)<.02)
  }
  balcony()
  for (let i=0; i<20 && world.rides.riding!=='slide'; i++) {
    world.drive(0,1,false)
    world.step()
  }
  assert.equal(world.rides.riding,'slide')
  world.drive(0,0,false)
  for (let i=0; i<42; i++) world.step()
  assert.ok(world.position.z > slide.end)
  assert.ok(Math.abs(world.height-.7)<.02)
  world.reset()
  go(0,0)
  balcony()
  go(2.28,-14.04)
  go(1.08,-13.53,true)
  go(-.25,-15.07,true)
  go(.1,-16.63,true)
  go(1.52,-17.94,true)
  go(2.73,-16.2,true)
  assert.ok(world.height > 5.8)
})

test('a jump boards the rotating carousel and the balloon rises and returns after dismount', async t => {
  const world=await startCourse(t)
  const go=(x,z,jump)=>walk(world,x,z,jump)
  go(-4.12,0)
  go(-4.12,-9.3)
  go(-4.1,-11.04,true)
  for (let i=0; i<35 && world.rides.riding!=='carousel'; i++) {
    world.drive(.25,-1,i===0)
    world.step()
  }
  assert.equal(world.rides.riding,'carousel')
  const start=world.position
  world.drive(0,0,false)
  for(let i=0; i<60; i++) world.step()
  const end=world.position
  assert.ok(Math.hypot(end.x-start.x,end.z-start.z) > .6)
  assert.ok(Math.hypot(end.x-carousel.x,end.z-carousel.z) < carousel.radius)
  world.reset()
  go(0,0)
  go(-4.12,0)
  go(-4.12,-9.3)
  go(-8.4,-9.35)
  go(-8.4,-10.72,true)
  go(lift.x,lift.z,true)
  for (let i=0; i<90; i++) world.step()
  assert.equal(world.rides.riding,'balloon')
  assert.ok(Math.abs(world.height-lift.high-.7)<.02)
  for(let i=0;i<100;i++){
    world.drive(0,i<23?1:0,i===0)
    world.step()
  }
  assert.equal(world.rides.riding,null)
  assert.ok(Math.abs(world.rides.height-lift.low)<.02)
  assert.equal(world.drop,2)
})

async function until(condition, description) {
  for (let tries = 0; tries < 250; tries++) {
    if (condition()) return
    await delay(20)
  }
  assert.fail(description)
}

test('two clients share a drop, tolerate a skipped sample and resume the same seat', {timeout: 18000}, async t => {
  const server = await startServer(0)
  const {port} = server.transport.server.address()
  const url = 'http://127.0.0.1:' + port
  const sdk = new Client(url)
  const active = new Set()
  t.after(async () => {
    await Promise.all([...active].map(room => room.leave()))
    await server.gracefullyShutdown(false)
  })

  const rejected = await fetch(url + '/matchmake/create/drop_test', {
    method: 'POST', headers: {Origin: 'https://unrelated.invalid', 'Content-Type': 'application/json'},
    body: '{}'
  })
  assert.equal(rejected.ok, false)
  assert.equal((await matchMaker.query({name: 'drop_test'})).length, 0)

  const a = await sdk.joinOrCreate('drop_test')
  active.add(a)
  const first = new Map()
  let started, elapsed
  a.onMessage('snapshot', sample => {
    if (!started) started = {tick: sample.tick, time: performance.now()}
    if (sample.tick === started.tick + 2 * tickRate) elapsed = performance.now() - started.time
    first.set(sample.tick, sample)
  })
  const b = await new Client(url).joinOrCreate('drop_test')
  active.add(b)
  assert.equal(a.roomId, b.roomId)
  assert.notEqual(a.sessionId, b.sessionId)
  const second = new Map()
  let skipped
  b.onMessage('snapshot', sample => {
    if (sample.drop === 2 && !skipped) skipped = sample.tick
    else second.set(sample.tick, sample)
  })
  await until(() => [...first.values()].some(s => s.settled && s.observers === 2), 'first landing')
  a.send('drop')
  b.send('drop')
  await until(() => [...second.values()].some(s => s.drop === 2 && s.settled), 'shared second landing')
  assert.ok(skipped)
  assert.ok(!second.has(skipped))
  assert.ok(second.has(skipped + 2))
  assert.deepEqual(second.get(skipped + 2), first.get(skipped + 2))
  assert.ok(second.get(skipped + 2).height > 1)
  assert.ok([...first.values()].every(s => s.tick % 2 === 0 && s.drop <= 2))
  await until(() => elapsed !== undefined, 'two seconds of simulation')
  // Allow scheduling jitter, but catch a second timer stealing time from the room clock.
  assert.ok(elapsed > 1300 && elapsed < 3300, `60 room ticks took ${elapsed} ms`)

  const session = b.sessionId
  const previousTick = Math.max(...second.keys())
  b.reconnection.minUptime = 0
  b.reconnection.delay = 100
  const resumed = new Promise(resolve => b.onReconnect.once(resolve))
  b.connection.close(CloseCode.MAY_TRY_RECONNECT, 'test disconnect')
  await resumed
  await until(() => [...second.values()].some(s => s.observers === 2 &&
    s.tick > previousTick + 2 && first.has(s.tick)), 'snapshots after reconnect')
  assert.equal(b.sessionId, session)
  assert.equal(b.roomId, a.roomId)
  const latest = [...second.keys()].filter(tick => first.has(tick)).at(-1)
  assert.deepEqual(second.get(latest), first.get(latest))
  await Promise.all([a.leave(), b.leave()])
  active.clear()
  await until(() => !matchMaker.getLocalRoomById(a.roomId), 'dispose after the last client leaves')
})
