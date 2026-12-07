export { PrivateRoom } from './room'

const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export default {
  async fetch(request:Request,env:{ROOMS:DurableObjectNamespace}) {
    const url=new URL(request.url)
    if(request.headers.get('Origin')!==url.origin) return new Response('Open this room on the same site.',{status:403})
    const create=url.pathname==='/api/rooms' && request.method==='POST'
    const route=url.pathname.match(/^\/api\/rooms\/([A-Z2-9]{6})\/(join|resume|socket)$/)
    if(!create && (!route || request.method!==(route[2]==='socket'?'GET':'POST'))) return new Response('Room route not found.',{status:404})
    if(request.method==='POST' && (!request.headers.get('Content-Type')?.startsWith('application/json') ||
      Number(request.headers.get('Content-Length'))>4096)) return new Response('Invalid room request.',{status:400})
    for(let retry=0;retry<4;retry++) {
      const code=create?Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>alphabet[n%32]).join(''):route![1]
      const stub=env.ROOMS.get(env.ROOMS.idFromName(code))
      const path='/api/rooms/'+code+'/'+(create?'create':route![2])
      const destination=new URL(path,url)
      const seat=url.searchParams.get('seat')
      if(route?.[2]==='socket' && seat!==null)destination.searchParams.set('seat',seat)
      if(route?.[2]==='socket' && url.searchParams.get('audio')==='1')destination.searchParams.set('audio','1')
      const res=await stub.fetch(new Request(destination,create?request.clone():request))
      if(!create || res.status!==409) return res
    }
    return new Response('Room creation is busy. Try again.',{status:503})
  }
}
