export type Phase = 'lobby' | 'write' | 'vote' | 'intermission' | 'ended'
export type ClueMode = 'free' | 'question' | 'draw'
export type Player = { id:string; name:string; avatar:string; active:boolean; ready:boolean }
export type Entry = { id:string; text:string; locked:boolean; edited:number }
export type Round = { number:number; entries:Entry[] }
export type Message = { id:string; text:string; at:number }
export type VoteResult = {
  cycle:number; eliminated:string|null;
  rows:{id:string; eligible:boolean; votedFor:string|null; received:number}[]
}
export type View = {
  game:number; mode:ClueMode; question:string; scores:Record<string,number>; awards:Record<string,number>; departed:string[]
  phase:Phase; turn:number; rounds:number; cycle:number; step:number; deadline:number; writer?:string;
  players:Player[]; host:string; me:string; topic:string; role:string; board:Round[];
  chat:Message[]; myVote:string; voteCount:number; news:string; result:string
  lockedVoters:string[]; lastVote:VoteResult|null
  runoffCandidates:string[]
}
