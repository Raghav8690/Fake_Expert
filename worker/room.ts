import { act, admit, depart, expirePhase, finishIfFinalTwo, nextWriter, occupants, room, view } from './game/private-match'
import type { Room } from './game/private-match'

import { cast } from '../shared/characters'
import { isClip } from '../shared/sounds'
import { DrawingRelay } from './game/live-drawing'

const avatars = new Set<string>(cast.map(([id]) => id))
type Attachment={id:string; lease?:string; last?:number; turn?:number; draft?:string; reacted?:number}
async function digest(text:string) {
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
}
export class PrivateRoom {
  private drawing=new DrawingRelay()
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
        const seat=url.searchParams.get('seat')
        if(seat!==null && !/^[a-f0-9-]{36}$/.test(seat))return new Response('Invalid seat.',{status:400})
        const cookieName=seat?'fe_seat_'+seat:'fe_session'
        const token=req.headers.get('Cookie')?.split(';').map(c=>c.trim()).find(c=>c.startsWith(cookieName+'='))?.slice(cookieName.length+1)
        const hash=token?await digest(token):''
        const p=token && occupants(r).find(p=>(!seat || p.id===seat) && p.credential===hash)
        if(!p) return new Response('Session expired. Rejoin the room.',{status:403})
        const [client,socket]=Object.values(new WebSocketPair())
        for(const old of this.ctx.getWebSockets(p.id)) old.close(4001,'Session opened elsewhere')
        const tags=url.searchParams.get('audio')==='1'?[p.id,'room-audio']:[p.id]
        this.ctx.acceptWebSocket(socket,tags)
        const entry=r.phase==='write'?r.board.at(-1)?.entries.find(e=>e.id===p.id):undefined
        socket.serializeAttachment({id:p.id,lease:p.credential,...(entry?{turn:r.turn,last:entry.edited,draft:entry.text}:{})})
        if(p.offlineUntil){delete p.offlineUntil;await this.save(r)}
        socket.send(JSON.stringify({...view(r,p.id),serverTime:now}))
        this.drawing.sync(r)
        if(Object.keys(this.drawing.state.sketches).length)socket.send(JSON.stringify({type:'ink_snapshot',drawing:this.drawing.state}))
        return new Response(null,{status:101,webSocket:client})
      }
      const body=await req.text()
      if(body.length>4096) return new Response('Request too large.',{status:413})
      let data
      try {data=JSON.parse(body)} catch {return new Response('Invalid identity.',{status:400})}
      if(!data || typeof data!=='object')return new Response('Invalid identity.',{status:400})
      const token=crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')
      let recovery=typeof data.token==='string'?data.token:''
      let player
      if(recovery){
        const hash=await digest(recovery)
        player=r.players.find(p=>p.recovery===hash)
        if(!player)return new Response('Saved player does not belong to this room.',{status:403})
      } else if(action==='resume'){
        // Upgrade pre-cache sessions once using their original HttpOnly cookie.
        const old=req.headers.get('Cookie')?.match(/(?:^|;\s*)fe_session=([a-f0-9]{64})(?:;|$)/)?.[1]
        const hash=old?await digest(old):''
        player=old && r.players.find(p=>!p.recovery && p.credential===hash)
        if(!player)return new Response('Join with your nickname to start a new seat.',{status:403})
      }
      if(!player && r.phase==='ended')return new Response('This session has ended.',{status:409})
      if(!player){
        const name=typeof data.name==='string'?data.name.trim():''
        if(name.length<2 || name.length>20 || !avatars.has(data.avatar))return new Response('Choose a nickname of 2–20 characters and a character.',{status:400})
        player={id:crypto.randomUUID(),name,avatar:data.avatar,credential:'',active:true,ready:false} as Room['players'][number]
      }
      try {admit(r,player)} catch(e){return new Response((e as Error).message,{status:409})}
      recovery ||= crypto.randomUUID()+crypto.randomUUID()
      player.recovery=await digest(recovery)
      player.credential=await digest(token)
      player.offlineUntil=now+15000
      await this.save(r);this.notify(r)
      const cookieName=data.tabSession===true?'fe_seat_'+player.id:'fe_session'
      return Response.json({code,id:player.id,token:recovery,score:r.scores?.[player.id] || 0,name:player.name,avatar:player.avatar},{headers:{'Cache-Control':'no-store','Set-Cookie':
        cookieName+'='+token+'; HttpOnly; SameSite=Strict; Path=/api/rooms/'+code+'/' + (url.protocol==='https:'?'; Secure':'')}})
    })
  }
  private async save(r:Room) {
    await this.ctx.storage.put('room',r)
    const grace=occupants(r).map(p=>p.offlineUntil || Infinity)
    await this.ctx.storage.setAlarm(Math.min(r.expires,r.deadline || Infinity,...grace))
  }
  private async load(now:number) {
    const r=await this.ctx.storage.get<Room>('room')
    if(!r) return
    if(now>=r.expires) {
      this.drawing=new DrawingRelay()
      for(const s of this.ctx.getWebSockets()) s.close(4004,'Room expired')
      await this.ctx.storage.deleteAll();return
    }
    if(r.phase==='vote' && r.deadline) {r.deadline=0;await this.save(r)}
    if(finishIfFinalTwo(r,now)){await this.save(r);this.notify(r)}
    const abandoned=occupants(r).filter(p=>p.offlineUntil && p.offlineUntil<=now)
    if(abandoned.length){
      for(const p of abandoned)depart(r,p.id,now)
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
      // Rooms already writing under the old shared timer keep their drafts and queue unfinished clues.
      if(!r.writer){nextWriter(r,now);await this.save(r);this.notify(r)}
    }
    if(r.deadline && now>=r.deadline) {
      const expiredTurn=r.phase==='write'?r.turn:undefined
      expirePhase(r,now)
      await this.save(r)
      this.notify(r,expiredTurn)
    }
    return r
  }
  private notify(r:Room,expiredTurn?:number) {
    this.drawing.sync(r)
    for(const s of this.ctx.getWebSockets()) {
      if(s.readyState===1) s.send(JSON.stringify({...view(r,s.deserializeAttachment().id),serverTime:Date.now(),expiredTurn}))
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
        const seat=occupants(r).find(p=>p.id===a.id)
        if(!seat || (a.lease && seat.credential!==a.lease))return
        if(cmd.type==='reaction'){
          if((r.phase!=='write' && r.phase!=='vote') || cmd.turn!==r.turn)throw Error('Reactions are available during play.')
          if(!isClip(cmd.clip))throw Error('Choose a room sound.')
          if(a.reacted && now-a.reacted<2000)throw Error('Wait two seconds between reactions.')
          s.serializeAttachment({...a,reacted:now})
          const packet=JSON.stringify({type:'reaction',clip:cmd.clip,player:seat.name})
          for(const peer of this.ctx.getWebSockets('room-audio'))if(peer.readyState===1)peer.send(packet)
          return
        }
        if(cmd.type==='ink'){
          const packet=JSON.stringify(this.drawing.update(r,a.id,cmd,now))
          for(const peer of this.ctx.getWebSockets())if(peer.readyState===1)peer.send(packet)
          return
        }
        if(cmd.type==='leave'){
          depart(r,a.id,now);await this.save(r)
          s.close(4000,'Left room');this.notify(r);return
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
  async webSocketError(s:WebSocket) {await this.webSocketClose(s)}
  async webSocketClose(s:WebSocket) {
    await this.ctx.blockConcurrencyWhile(async()=>{
      const r=await this.load(Date.now()), a:Attachment=s.deserializeAttachment()
      if(!r || this.ctx.getWebSockets(a.id).some(other=>other!==s && other.readyState===1)) return
      const seat=occupants(r).find(p=>p.id===a.id)
      if(!seat || (a.lease && seat.credential!==a.lease))return
      const entry=r.board.at(-1)?.entries.find(e=>e.id===a.id)
      if(r.phase==='write' && a.turn===r.turn && a.draft!==undefined && entry && !entry.locked) {
        entry.text=a.draft;entry.edited=a.last || 0
      }
      depart(r,a.id,Date.now());await this.save(r);this.notify(r)
      s.close()
    })
  }
}
