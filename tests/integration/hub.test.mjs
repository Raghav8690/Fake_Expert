import assert from 'node:assert/strict'
import {test, before, after} from 'node:test'
import {spawn} from 'node:child_process'
import {existsSync, mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
import {chromium} from 'playwright-core'

const port = process.env.HUB_TEST_PORT || '17983'
const origin = 'http://127.0.0.1:'+port
const roomPath = '/games/fake-expert/'
const soloPath = '/games/escape-your-past/'
const brave = '/snap/brave/current/opt/brave.com/brave/brave'
const errors = []
let server, browser

before(async () => {
  const scratch = mkdtempSync(join(tmpdir(),'playroom-'))
  server = spawn('node_modules/.bin/wrangler', [
    'dev','--local','-c','wrangler.hub.jsonc','-c','wrangler.jsonc',
    '--port',port,'--inspector-port','0','--persist-to',scratch,
  ],{env:{...process.env, WRANGLER_SEND_METRICS:'false', WRANGLER_LOG_PATH:scratch}, stdio:['ignore','pipe','pipe']})
  let log = ''
  const collect = chunk => { log += chunk }
  server.stdout.on('data',collect)
  server.stderr.on('data',collect)
  for (let i=0; i<150 && !log.includes('Ready on'); i++) {
    if (server.exitCode!==null) break
    await delay(100)
  }
  if (!log.includes('Ready on')) throw new Error(log)
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || (existsSync(brave) ? brave : undefined)})
})

after(async () => {
  await browser?.close()
  server?.kill('SIGTERM')
  assert.deepEqual(errors,[])
})

async function page(width = 1280,height = 860) {
  const p = await browser.newPage({baseURL:origin, viewport:{width,height}})
  p.setDefaultTimeout(8000)
  p.on('pageerror',e=>errors.push(e.message))
  return p
}
const button = (p,name) => p.getByRole('button',{name,exact:true})
async function capture(p,name) {
  if (!process.env.HUB_SCREENSHOTS) return
  await p.evaluate(()=>document.fonts.ready)
  await p.screenshot({path:join(process.env.HUB_SCREENSHOTS,name+'.png'),fullPage:true})
}

test('hub entries stay independent, legacy invitations and errors route correctly',async()=>{
  const p = await page()
  await p.goto('/')
  await p.waitForSelector('.game')
  const title=p.getByRole('heading',{name:'Pick a game.',exact:true})
  const background=p.locator('.floaties')
  await title.waitFor()
  assert.equal(await background.getAttribute('aria-hidden'),'true')
  assert.equal(await background.evaluate(el=>getComputedStyle(el).pointerEvents),'none')
  for (const layer of [title,background]) {
    assert(await layer.evaluate(el=>el.getAnimations({subtree:true}).some(a=>a.playState==='running')))
  }
  const games = await p.locator('.game').evaluateAll(links=>links.map(a=>a.pathname))
  assert.equal(games.length,new Set(games).size)
  assert(games.includes(soloPath) && games.includes(roomPath))
  await capture(p,'hub')
  await button(p,'How to play').click()
  assert(await background.evaluate(el=>el.getAnimations({subtree:true}).every(a=>a.playState==='paused')))
  await button(p,'Done').click()
  await p.setViewportSize({width:375,height:740})
  await capture(p,'mobile')
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await p.emulateMedia({reducedMotion:'reduce'})
  for (const layer of [title,background]) {
    assert.equal(await layer.evaluate(el=>el.getAnimations({subtree:true}).length),0)
  }
  for (const path of games) {
    await p.locator('a.game[href="'+path+'"]').click()
    await button(p,'How to play').click()
    const guide = p.getByRole('dialog',{name:'How to play'})
    await guide.waitFor()
    assert((await guide.getByRole('listitem').count()) >= 2)
    if (path === soloPath) {
      const help = await guide.innerText()
      assert.match(help,/Invisibility · 5 s/)
      assert.match(help,/Diamond Rush · 8 s/)
      assert.match(help,/Barriers/)
    }
    await capture(p,path.split('/')[2]+'-guide')
    await button(p,'Done').click()
    await p.getByRole('link',{name:/All games/}).click()
    await p.waitForURL(origin+'/')
  }
  await p.goto('/?room=abC234&token=ignored')
  await p.getByLabel('Room code').waitFor()
  assert.equal(p.url(),origin+roomPath+'?room=ABC234')
  assert.equal(await p.getByLabel('Room code').inputValue(),'ABC234')
  for (const path of ['/games/missing/','/api/rooms-other','/api/missing','/assets/missing.js']) {
    assert.equal((await fetch(origin+path)).status,404)
  }
  assert.equal((await fetch(origin+'/api/rooms',{method:'POST',headers:{Origin:'https://example.org'}})).status,403)
  const solo = await (await fetch(origin+soloPath)).text()
  const bundle = solo.match(/<script[^>]*src="([^"]+)"/)[1]
  for(const path of ['/',roomPath]) assert(!(await (await fetch(origin+path)).text()).includes(bundle))
  await p.close()
})

test('Surprise me shuffles without navigating and lets the player reroll, dismiss or play',async()=>{
  const p = await page()
  await p.goto('/')
  const modal = p.getByRole('dialog',{name:'Surprise me'})
  const pick = modal.getByRole('link')
  await button(p,'Surprise me').click()
  await modal.getByText('Shuffling…').waitFor()
  assert.equal(await pick.count(),0)
  await capture(p,'shuffle')
  await pick.waitFor()
  const first = await pick.getAttribute('href')
  assert([roomPath,soloPath].includes(first))
  assert.equal(p.url(),origin+'/')
  await modal.locator('.winner').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)))
  await capture(p,'winner')
  await p.setViewportSize({width:375,height:670})
  await button(p,'Surprise me again').click()
  await modal.getByText('Shuffling…').waitFor()
  await pick.waitFor()
  assert.notEqual(await pick.getAttribute('href'),first)
  await modal.locator('.winner').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)))
  await capture(p,'winner-phone')
  await button(p,'Choose manually').click()
  await modal.waitFor({state:'hidden'})
  assert.equal(p.url(),origin+'/')
  await button(p,'Surprise me').click()
  await p.keyboard.press('Escape')
  await modal.waitFor({state:'hidden'})
  await p.emulateMedia({reducedMotion:'reduce'})
  await button(p,'Surprise me').click()
  assert.equal(await modal.locator('.deck').count(),0)
  const target = await pick.getAttribute('href')
  await pick.click()
  await p.waitForURL(origin+target)
  await p.close()
})

test('solo movement, pause, loss, replay, sharing, retry and storage work offline after load',async()=>{
  const p = await page()
  const api = []
  p.on('request',r=>{if(r.url().includes('/api/')) api.push(r.method())})
  p.on('websocket',()=>api.push('socket'))
  await p.addInitScript(()=>{
    window.ghostVoices = 0
    const createOscillator = AudioContext.prototype.createOscillator
    AudioContext.prototype.createOscillator = function () {
      const osc = createOscillator.call(this)
      const start = osc.start.bind(osc)
      osc.start = time => {
        if (osc.type === 'triangle') window.ghostVoices++
        start(time)
      }
      return osc
    }
    // Capture the share intent locally instead of opening an OS share sheet.
    Object.defineProperty(navigator,'canShare',{value:()=>true})
    Object.defineProperty(navigator,'share',{value:async data=>{
      const card = await createImageBitmap(data.files[0])
      window.shared = [data.url,card.width,card.height]
      card.close()
    }})
  })
  await p.goto(soloPath+'?v=2&seed=12345&t=2844&n=9')
  await p.waitForSelector('canvas')
  await p.waitForFunction(()=>document.querySelector('canvas').getContext('2d').getImageData(1,1,1,1).data[3] > 0)
  await p.getByRole('textbox',{name:'Username'}).pressSequentially('Wasp')
  await button(p,'Frog').click()
  await button(p,'Play').waitFor()
  await capture(p,'solo')
  await p.setViewportSize({width:320,height:568})
  assert(await p.locator('.actions').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight))
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await p.setViewportSize({width:390,height:820})
  await capture(p,'touch')
  await p.locator('button.edit-player').click()
  assert.equal(await p.getByRole('dialog').getByLabel('Username').inputValue(),'Wasp')
  await p.getByRole('dialog').getByLabel('Username').fill('Nova')
  await button(p,'Panda').click()
  await capture(p,'editor')
  await button(p,'Done').click()
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await p.context().setOffline(true)
  const stick = await p.locator('.joystick').boundingBox()
  await p.mouse.move(stick.x+70,stick.y+45)
  await p.mouse.down()
  await p.mouse.move(stick.x+130,stick.y+45)
  await button(p,'Pause').waitFor()
  await p.mouse.up()
  await button(p,'How to play').click()
  await p.keyboard.press('Escape')
  await button(p,'Resume').waitFor()
  await button(p,'Restart').click()
  await button(p,'Play').click()
  await button(p,'Try again').waitFor({timeout:18000})
  assert.equal(await p.locator('.result').innerText(),'10.00 s')
  assert.equal(await p.evaluate(()=>window.ghostVoices),4)
  assert.match(await p.locator('.loser').innerText(),/Nova/)
  await capture(p,'lost')
  await p.getByText('Save image').waitFor()
  await button(p,'Challenge a friend').click()
  await p.waitForFunction(()=>window.shared)
  assert.deepEqual(await p.evaluate(()=>window.shared),[origin+soloPath+'?v=2&seed=12345&t=600&n=0',1080,1920])
  await button(p,'Watch last 5 s').click()
  await button(p,'Stop replay').click()
  await button(p,'Try again').click()
  await p.keyboard.down('ArrowRight')
  await button(p,'Pause').click()
  await p.keyboard.up('ArrowRight')
  await button(p,'Resume').waitFor()
  assert.deepEqual(api,[])
  await button(p,'Sound on').click()
  await p.context().setOffline(false)
  await p.reload()
  await button(p,'Sound off').waitFor()
  await p.locator('button.edit-player').click()
  assert.equal(await p.getByRole('dialog').getByLabel('Username').inputValue(),'Nova')
  assert.equal(await button(p,'Panda').getAttribute('aria-pressed'),'true')
  await button(p,'Done').click()
  await p.locator('.best').click()
  await p.getByText('10.00 s · 0 pts').waitFor()
  await button(p,'Done').click()
  await p.getByText('New arena').click()
  assert(!new URL(p.url()).searchParams.has('t'))
  await p.close()
})

test('touch input works in landscape and a cancelled gesture returns to neutral',async()=>{
  const p=await browser.newPage({baseURL:origin, viewport:{width:740,height:360},hasTouch:true,isMobile:true})
  p.setDefaultTimeout(6000)
  await p.goto(soloPath+'?v=2&seed=12345')
  await p.waitForSelector('canvas')
  const stick = await p.locator('.joystick').boundingBox()
  const session = await p.context().newCDPSession(p)
  const touch = (type,x) => session.send('Input.dispatchTouchEvent',{type,
    touchPoints:x ? [{x:stick.x+x,y:stick.y+45}] : []})
  await touch('touchStart',60)
  await touch('touchMove',120)
  await button(p,'Pause').waitFor()
  await touch('touchCancel')
  await p.waitForFunction(()=>!document.querySelector('.joystick').dataset.active)
  await capture(p,'landscape')
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  assert(await p.locator('.effects').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight))
  await button(p,'Pause').tap()
  await button(p,'Resume').tap()
  await button(p,'Pause').waitFor()
  await p.close()
})

test('a four-player room survives refresh and plays through a decisive vote via the gateway',async()=>{
  const players = []
  let code
  for (let i=0;i<4;i++) {
    const p = await page()
    players.push(p)
    await p.goto(roomPath+(i?'?room='+code:''))
    if (!i) await p.getByText('Create private room →').click()
    await p.getByLabel('Nickname').fill('Guest '+i)
    await button(p,'Enter private lobby').click()
    await p.getByText('Private lobby',{exact:true}).waitFor()
    if (!i) {
      code = await p.locator('.meta strong').innerText()
      assert.match(code,/^[A-Z2-9]{6}$/)
      await p.reload()
      await p.getByText('Private lobby',{exact:true}).waitFor()
      await p.getByLabel('Rounds per game').selectOption('1')
    }
    await button(p,'Ready up').click()
    await button(p,'Unready').waitFor()
  }
  await button(players[0],'Start match').click()
  const roles = await Promise.all(players.map(p=>p.locator('.role-tag').innerText()))
  const fake = roles.indexOf('Fake Expert')
  assert.equal(roles.filter(r=>r==='Real Expert').length,3)
  assert(fake>=0)
  const topics = await Promise.all(players.map(p=>p.locator('.topic-tag').innerText()))
  assert.equal(topics.filter(t=>t===topics[fake]).length,1)
  for(const p of players) {
    await p.locator('textarea:not([readonly])').fill('Example clue')
    await button(p,'Lock clue').click()
  }
  for(const [i,p] of players.entries()) {
    await p.locator('label').filter({hasText:'Guest '+(i===fake ? (i+1)%4 : fake)}).click()
    await button(p,'Lock vote').click()
  }
  for (const p of players) {
    await p.getByText('Game complete',{exact:true}).waitFor()
    await p.close()
  }
})
