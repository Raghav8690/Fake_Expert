import { maxStrokes, validStroke } from '../../shared/drawing.ts'
import type { LiveDrawing, Stroke } from '../../shared/drawing.ts'
import type { Room } from './private-match.ts'

// Deliberately separate from Room, the object written to Durable Object storage.
export class DrawingRelay {
  state:LiveDrawing={turn:-1,artist:'',sketches:{}}
  private rates=new Map<string,{since:number;count:number}>()

  sync(r:Room) {
    const turn=r.mode==='draw' && r.phase==='write'?r.turn:-1
    if(this.state.turn!==turn){
      this.state={turn,artist:'',sketches:{}}
      this.rates.clear()
    }
    for(const id of Object.keys(this.state.sketches)){
      if(!r.players.some(p=>p.id===id && p.active)){
        delete this.state.sketches[id]
        this.rates.delete(id)
        if(this.state.artist===id)this.state.artist=''
      }
    }
  }
  update(r:Room,id:string,cmd:{turn:number;key:string;stroke:Stroke},now:number) {
    this.sync(r)
    const entry=r.board.at(-1)?.entries.find(e=>e.id===id)
    if(this.state.turn<0 || id!==r.writer || cmd.turn!==r.turn || now>=r.deadline || !entry || entry.locked ||
      !r.players.some(p=>p.id===id && p.active))throw Error('Drawing is closed.')
    if(typeof cmd.key!=='string' || !/^[0-9a-f-]{36}$/.test(cmd.key) || !validStroke(cmd.stroke))throw Error('Invalid drawing stroke.')
    let rate=this.rates.get(id)
    if(!rate || now-rate.since>=1000){rate={since:now,count:0};this.rates.set(id,rate)}
    if(++rate.count>24)throw Error('Please slow down your strokes.')
    const sketch=this.state.sketches[id]??={}
    if(!sketch[cmd.key] && Object.keys(sketch).length>=maxStrokes)throw Error('The pad is full. Lock your drawing.')
    const {tool,color,width,points}=cmd.stroke
    const stroke={tool,color,width,points}
    sketch[cmd.key]=stroke
    this.state.artist=id
    return {type:'ink',turn:r.turn,id,key:cmd.key,stroke}
  }
}
