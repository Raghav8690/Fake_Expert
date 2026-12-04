import { act, expirePhase, room, view } from './game/private-match'
import type { Room } from './game/private-match'

const avatars=['chintu','bunty','uncle','pappu','aunty','golu','jatin','billi']
type Attachment={id:string; last?:number; turn?:number; draft?:string}
async function digest(text:string) {
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
}
export class PrivateRoom {
  constructor(private ctx:DurableObjectState) {}
  async fetch(req:Request) {
    return this.ctx.blockConcurrencyWhile(async()=>{
      const url=new URL(req.url), [, , ,code,action]=url.pathname.split('/')
      const now=Date.now()
      let r=await this.load(now)
      if(action==='create' && r) return new Response('Code in use.',{status:409})
      if(!r && action!=='create') return new Response('Room code not found or room expired.',{status:404})
      r??=room(now)
      if(action==='socket') {
        if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket') return new Response('WebSocket required.',{status:426})
        const token=req.headers.get('Cookie')?.match(/(?:^|;\s*)fe_session=([a-f0-9]{64})(?:;|$)/)?.[1]
        const hash=token?await digest(token):''
        const p=r.players.find(p=>p.credential===hash)
        if(!p) return new Response('Session expired. Rejoin the room.',{status:403})
        const [client,socket]=Object.values(new WebSocketPair())
        for(const old of this.ctx.getWebSockets(p.id)) old.close(4001,'Session opened elsewhere')
        this.ctx.acceptWebSocket(socket,[p.id])
        const entry=r.phase==='write'?r.board.at(-1)?.entries.find(e=>e.id===p.id):undefined
        socket.serializeAttachment(entry?{id:p.id,turn:r.turn,last:entry.edited,draft:entry.text}:{id:p.id})
        if(p.offlineUntil){delete p.offlineUntil;await this.save(r)}
        socket.send(JSON.stringify({...view(r,p.id),serverTime:now}))
        return new Response(null,{status:101,webSocket:client})
      }
      if(r.phase!=='lobby' || r.players.length>=8) return new Response('Match in progress or room full.',{status:409})
      const body=await req.text()
      if(body.length>4096) return new Response('Request too large.',{status:413})
      let data
      try {data=JSON.parse(body)} catch {return new Response('Invalid identity.',{status:400})}
      const name=typeof data?.name==='string'?data.name.trim():''
      if(name.length<2 || name.length>20 || !avatars.includes(data?.avatar) ||
        r.players.some(p=>p.name.toLowerCase()===name.toLowerCase())) return new Response('Choose an unused nickname of 2–20 characters and a character.',{status:400})
      const token=crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')
      const id=crypto.randomUUID()
      r.players.push({id,name,avatar:data.avatar,credential:await digest(token),active:true,ready:false,offlineUntil:now+60000})
      if(!r.host) r.host=id
      await this.save(r);this.notify(r)
      return Response.json({code},{headers:{'Cache-Control':'no-store','Set-Cookie':
        'fe_session='+token+'; HttpOnly; SameSite=Strict; Path=/api/rooms/'+code+'/' + (url.protocol==='https:'?'; Secure':'')}})
    })
  }
  private async save(r:Room) {
    await this.ctx.storage.put('room',r)
    const grace=r.phase==='lobby'?r.players.map(p=>p.offlineUntil || Infinity):[]
    await this.ctx.storage.setAlarm(Math.min(r.expires,r.deadline || Infinity,...grace))
  }
  private async load(now:number) {
    const r=await this.ctx.storage.get<Room>('room')
    if(!r) return
    if(now>=r.expires) {
      for(const s of this.ctx.getWebSockets()) s.close(4004,'Room expired')
      await this.ctx.storage.deleteAll();return
    }
    if(r.phase==='vote' && r.deadline) {r.deadline=0;await this.save(r)}
    if(r.phase==='lobby' && r.players.some(p=>p.offlineUntil && p.offlineUntil<=now)) {
      r.players=r.players.filter(p=>!p.offlineUntil || p.offlineUntil>now)
      if(!r.players.length){await this.ctx.storage.deleteAll();return}
      if(!r.players.some(p=>p.id===r.host))r.host=r.players[0].id
      await this.save(r);this.notify(r)
    }
    if(r.phase==='write') {
      for(const s of this.ctx.getWebSockets()) {
        const a:Attachment=s.deserializeAttachment()
        const entry=r.board.at(-1)!.entries.find(e=>e.id===a.id)
        if(a.turn===r.turn && entry && !entry.locked && a.draft!==undefined) {
          entry.text=a.draft;entry.edited=a.last || 0
        }
      }
    }
    if(r.deadline && now>=r.deadline) {expirePhase(r,now);await this.save(r);this.notify(r)}
    return r
  }
  private notify(r:Room) {
    for(const s of this.ctx.getWebSockets()) {
      if(s.readyState===1) s.send(JSON.stringify({...view(r,s.deserializeAttachment().id),serverTime:Date.now()}))
    }
  }
  async alarm() {await this.ctx.blockConcurrencyWhile(async()=>{await this.load(Date.now())})}
  async webSocketMessage(s:WebSocket,raw:string|ArrayBuffer) {
    await this.ctx.blockConcurrencyWhile(async()=>{
      try {
        if(typeof raw!=='string' || raw.length>4096) throw Error('Invalid room message.')
        const cmd=JSON.parse(raw), now=Date.now(), a:Attachment=s.deserializeAttachment()
        const r=await this.load(now)
        if(!r || s.readyState!==1) return
        if(cmd.type==='leave' && r.phase==='lobby') {
          r.players=r.players.filter(p=>p.id!==a.id)
          if(r.host===a.id)r.host=r.players[0]?.id || ''
          s.close(1000,'Left lobby')
          if(!r.players.length) {await this.ctx.storage.deleteAll();return}
          await this.save(r);this.notify(r);return
        }
        if((cmd.type==='start' || cmd.type==='continue') && r.players.some(p=>!r.departed?.includes(p.id) && !this.ctx.getWebSockets(p.id).some(s=>s.readyState===1))) throw Error('All returning players must be connected.')
        if(cmd.type==='draft' && now-(a.last || 0)<240) return
        act(r,a.id,cmd,now)
        if(cmd.type==='draft') {
          s.serializeAttachment({...a,turn:r.turn,draft:cmd.text,last:now})
          const delta=JSON.stringify({type:'draft',turn:r.turn,id:a.id,text:cmd.text,edited:now})
          for(const peer of this.ctx.getWebSockets()) if(peer.readyState===1) peer.send(delta)
        } else {await this.save(r);this.notify(r)}
      } catch(e) {
        if(s.readyState===1) s.send(JSON.stringify({error:e instanceof Error?e.message:'Action unavailable.'}))
      }
    })
  }
  async webSocketClose(s:WebSocket) {
    await this.ctx.blockConcurrencyWhile(async()=>{
      const r=await this.load(Date.now()), a:Attachment=s.deserializeAttachment()
      if(!r || this.ctx.getWebSockets(a.id).some(other=>other!==s && other.readyState===1)) return
      if(r.phase==='lobby') {
        const player=r.players.find(p=>p.id===a.id)
        if(player){player.offlineUntil=Date.now()+60000;player.ready=false;await this.save(r);this.notify(r)}
      }
      const entry=r.board.at(-1)?.entries.find(e=>e.id===a.id)
      if(r.phase==='write' && a.turn===r.turn && a.draft!==undefined && entry && !entry.locked) {
        entry.text=a.draft;entry.edited=a.last || 0;await this.save(r)
      }
      s.close()
    })
  }
}
