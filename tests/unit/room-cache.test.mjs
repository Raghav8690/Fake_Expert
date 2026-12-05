import assert from 'node:assert/strict'
import test from 'node:test'
import {cachePlayer,forgetPlayer,savedPlayers,tabPlayer} from '../../src/room-cache.ts'

function storage() {
  return Object.create({
    getItem(key){return this[key] ?? null},
    setItem(key,value){this[key]=value},
    removeItem(key){delete this[key]}
  })
}

test('migrating a saved host and joining as a guest keep both seats independently recoverable',t=>{
  const local=storage(), hostTab=storage(), guestTab=storage()
  const host={id:'host',token:'host-token',name:'Anya',avatar:'chintu',score:100}
  const guest={id:'guest',token:'guest-token',name:'Mira',avatar:'billi',score:0}
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:local})
  let tab=hostTab
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,get:()=>tab})
  t.after(()=>{delete globalThis.localStorage;delete globalThis.sessionStorage})
  local.setItem('fake-expert:player:ABC234',JSON.stringify({...host,id:undefined}))
  assert.equal(tabPlayer('ABC234').token,host.token)
  cachePlayer('ABC234',host)
  tab=guestTab
  assert.equal(tabPlayer('ABC234'),null)
  cachePlayer('abc234',guest)
  assert.equal(tabPlayer('ABC234').id,guest.id)
  assert.equal(savedPlayers('ABC234').length,2)
  tab=hostTab
  assert.deepEqual(tabPlayer('ABC234'),host)
  forgetPlayer('ABC234',guest)
  assert.deepEqual(savedPlayers('abc234'),[host])
  assert.deepEqual(savedPlayers('ZZZ234'),[])
})
