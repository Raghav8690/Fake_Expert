import test from 'node:test'
import assert from 'node:assert/strict'
import gateway from '../../worker/hub/index.ts'

test('only the room prefix can reach Fake Expert and transports stay intact',async()=>{
  const requests=[]
  const response=new Response('ok')
  const env={FAKE_EXPERT:{fetch:async req=>{requests.push(req);return response}}}
  for (const path of ['/api/rooms','/api/rooms/ABC234/socket?seat=abc&audio=1']) {
    const request=new Request('https://example.org'+path)
    assert.equal(await gateway.fetch(request,env),response)
    assert.equal(requests.at(-1),request)
  }
  for (const path of ['/api/roomstest','/api/games/escape-your-past','/api/FAKE_EXPERT','/games/missing/']) {
    assert.equal((await gateway.fetch(new Request('https://example.org'+path),env)).status,404)
  }
  assert.equal(requests.length,2)
})
test('a failing binding does not retry a room creation or reveal the exception',async()=>{
  let calls=0
  const env={FAKE_EXPERT:{fetch:async()=>{calls++;throw new Error('sensitive details')}}}
  const res=await gateway.fetch(new Request('https://example.org/api/rooms',{method:'POST'}),env)
  assert.equal(calls,1)
  assert.equal(res.status,503)
  assert.equal(res.headers.get('Cache-Control'),'no-store')
  assert.doesNotMatch(await res.text(),/sensitive/)
})
