type Identity = {token:string;score:number;name:string;avatar:string}
const key=(room:string)=>'fake-expert:player:'+room.toUpperCase()

export function cachedPlayer(room:string):Identity|null {
  try {
    const value=JSON.parse(localStorage.getItem(key(room)) || 'null')
    return value && typeof value.token==='string' && typeof value.name==='string'?value:null
  } catch {return null}
}
export function cachePlayer(room:string,value:Identity) {
  localStorage.setItem(key(room),JSON.stringify({token:value.token,score:value.score,name:value.name,avatar:value.avatar}))
}
export function forgetPlayer(room:string) {localStorage.removeItem(key(room))}
