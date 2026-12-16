import {boards} from './boards.ts'

// One status per visited level in order. A skipped board can still be cleared.
export type Progress=('cleared'|'skipped')[]

export function loadProgress(raw:string|null):Progress {
  try {
    const state:unknown=JSON.parse(raw??'[]')
    if(Array.isArray(state) && state.length<=boards.length &&
      state.every((value,i)=>value==='cleared' || (value==='skipped' && i<boards.length-1))) return state
  } catch { /* Ignore an incomplete local save. */ }
  return []
}

export function unlocked(progress:Progress) {
  return Math.min(progress.length,boards.length-1)
}

export function complete(progress:Progress,index:number,status:Progress[number]):Progress {
  if(index<0 || index>unlocked(progress) || progress[index]==='cleared') return progress
  if(status==='skipped' && index===boards.length-1) return progress
  const next=progress.slice()
  next[index]=status
  return next
}
