export type Identity = {id?:string;token:string;score:number;name:string;avatar:string}
const roomKey=(code:string)=>'fake-expert:player:'+code.toUpperCase()
function read(key:string):Identity|null {
  try {
    const value=JSON.parse(localStorage.getItem(key) || 'null')
    return value && typeof value.token==='string' && typeof value.name==='string'?value:null
  } catch {return null}
}

export function savedPlayers(code:string):Identity[] {
  if(!/^[A-Z2-9]{6}$/i.test(code))return []
  const prefix=roomKey(code)
  const keys=Object.keys(localStorage).filter(key=>key===prefix || key.startsWith(prefix+':'))
  return keys.map(read).filter((player):player is Identity=>player!==null)
}

export function tabPlayer(code:string) {
  const prefix=roomKey(code)
  const id=sessionStorage.getItem(prefix)
  return read(id?prefix+':'+id:prefix)
}

export function cachePlayer(code:string,player:Identity) {
  const prefix=roomKey(code)
  const {id,token,score,name,avatar}=player
  if(id){
    localStorage.setItem(prefix+':'+id,JSON.stringify({id,token,score,name,avatar}))
    sessionStorage.setItem(prefix,id)
    if(read(prefix)?.token===token)localStorage.removeItem(prefix)
  } else localStorage.setItem(prefix,JSON.stringify({token,score,name,avatar}))
}

export function forgetPlayer(code:string,player:Identity|null) {
  if(player)localStorage.removeItem(roomKey(code)+(player.id?':'+player.id:''))
}
