// Four shelves, left to right. Each cell is a domino (d), a spring ball (*),
// a bare section of rail (-), or an opening (space). Ramps are x, y, length, tilt.
type Board = {
  name: string
  goal: number
  aim: number
  rows: string[]
  ramps: [number,number,number,number][]
}

export const boards:Board[] = [
  {name:'First domino',goal:16,aim:44,rows:[
    '  ddd*ddddd   ',
    'dd*dddd  dd*d ',
    '  dddddd*ddd  ',
    'ddd*dddddd*ddd',
  ],ramps:[[54,245,80,17],[426,368,80,-19]]},
  {name:'Split decision',goal:13,aim:18,rows:[
    'ddd*d    d*ddd',
    '   dd*d*ddd   ',
    'dd*ddd  ddd*dd',
    'd*dddddddddd*d',
  ],ramps:[[240,160,104,-19],[49,276,72,22],[431,276,72,-22]]},
  {name:'Downhill jam',goal:13,aim:335,rows:[
    'd*dddd*       ',
    '    dd*ddd*   ',
    '        *ddd*d',
    'dddd*dddd*dddd',
  ],ramps:[[357,168,172,-20],[85,293,116,16],[207,425,107,23]]},
  {name:'Pop rocks',goal:23,aim:0,rows:[
    ' d*d  **  d*d ',
    '   *dddddd*   ',
    'd*ddd    ddd*d',
    'dd*ddd**ddd*dd',
  ],ramps:[[240,400,105,12]]},
  {name:'The waterfall',goal:27,aim:28,rows:[
    '    *ddd  *ddd',
    'dd*ddd  d*    ',
    '    *ddd*ddddd',
    'dddd*ddddd*ddd',
  ],ramps:[[60,170,87,24],[420,287,87,-24],[60,410,87,24]]},
  {name:'Lucky bounce',goal:22,aim:6,rows:[
    'ddd*      *ddd',
    '  ddd*dd*ddd  ',
    'ddd*d    d*ddd',
    'dd*dddddddd*dd',
  ],ramps:[[189,167,82,24],[291,167,82,-24],[240,420,133,-13]]},
  {name:'Mind the gap',goal:32,aim:351,rows:[
    '   ddd*  dd*d ',
    'dd*d   d*dd   ',
    '  dd*dd   d*dd',
    'ddd*dd  dd*ddd',
  ],ramps:[[50,155,74,-20],[419,299,88,20],[240,524,43,0]]},
  {name:'Double trouble',goal:32,aim:42,rows:[
    '*dddd    dddd*',
    '  dd*    *dd  ',
    '    d*dd*d    ',
    'd*ddd*dd*ddd*d',
  ],ramps:[[240,123,107,15],[58,382,88,20],[422,382,88,-20]]},
  {name:'The zigzag',goal:24,aim:23,rows:[
    'd*ddd d*d     ',
    '     *ddd dd*d',
    '*dddd  *d     ',
    'dddd*ddddd*ddd',
  ],ramps:[[397,159,122,23],[83,286,122,-23],[397,410,122,23]]},
  {name:'Grand finale',goal:40,aim:0,rows:[
    ' dd*d ** d*dd ',
    'd*ddd    ddd*d',
    '  *ddd**ddd*  ',
    'd*dd*dddd*dd*d',
  ],ramps:[[240,291,64,14],[136,99,76,-19],[344,99,76,19]]},
]

export function hitPoints(combo:number,star:boolean) {
  return 10+Math.min(10,combo-1)*2+(star?30:0)
}

export function maxScore(index:number) {
  const targets=boards[index].rows.join('').match(/[d*]/g)??[]
  return targets.reduce((sum,cell,i)=>sum+hitPoints(i+1,cell==='*'),0)
}

export function challenge(search:string) {
  const params=new URLSearchParams(search)
  const read=(key:string)=>params.getAll(key).length===1 ? params.get(key) : null
  const board=read('board')
  if(!['1','2'].includes(read('v')??'') || !board || !/^[1-9]\d?$/.test(board) || +board>boards.length)
    return {index:0,target:undefined}
  const score=read('score')
  const index=+board-1
  const raw=read('seed')
  const seed=raw && /^\d{1,10}$/.test(raw) && +raw<=0xffffffff ? +raw : undefined
  return {index,...(seed===undefined?{}:{seed}),target:score && /^\d{1,4}$/.test(score) && +score<=maxScore(index) ? +score : undefined}
}

export function path(index:number,score?:number,seed?:number) {
  return '/games/one-move/?v=2&board='+(index+1)+(score===undefined?'':'&score='+score)
    +(seed===undefined?'':'&seed='+seed)
}
