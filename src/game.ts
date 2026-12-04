// Public sample cases for solo practice. Multiplayer content belongs in the Worker.
export const cases = [
  { category: 'Technology', topic: 'Wi-Fi', aliases: ['wifi', 'wireless internet'], question: 'When does this cause the most frustration?', clues: ['When it drops during a meeting.', 'When the battery runs out.', 'When everyone uses it at once.'] },
  { category: 'Travel', topic: 'Suitcase', aliases: ['luggage'], question: 'What mistake do people make with it?', clues: ['They forget how much it weighs.', 'They pick one just like everyone else’s.', 'They forget to charge it.'] },
  { category: 'Everyday life', topic: 'Umbrella', aliases: ['parasol'], question: 'When would you wish you had one?', clues: ['Right after stepping off the bus.', 'When the sky goes dark.', 'When the lights go out.'] },
  { category: 'College life', topic: 'Exam', aliases: ['test'], question: 'Give the worst possible advice about it.', clues: ['Leave the easiest part blank.', 'Start preparing on the way there.', 'Everyone respects extra-large handwriting.'] },
  { category: 'Food', topic: 'Popcorn', aliases: [], question: 'Write a one-star review for it.', clues: ['Paid for a bucket of air.', 'My neighbour heard every bite.', 'The last one nearly cost me a tooth.'] },
  { category: 'Travel', topic: 'Train', aliases: ['railway train'], question: 'Write a one-star review for it.', clues: ['My seat faced yesterday.', 'My stop lasted about three seconds.', 'My bag had a better view than I did.'] },
  { category: 'Everyday life', topic: 'Elevator', aliases: ['lift'], question: 'Give the worst possible advice about it.', clues: ['Press every button for faster service.', 'Block the exit while deciding.', 'Make intense eye contact the whole time.'] },
  { category: 'Technology', topic: 'Password', aliases: ['passphrase'], question: 'Give the worst possible advice about it.', clues: ['Use your first name everywhere.', 'Tape it to the screen.', 'Borrow one from a friend.'] },
  { category: 'Food', topic: 'Ice cream', aliases: ['gelato'], question: 'What is the worst time to have it?', clues: ['Just before a long speech.', 'When both hands are full.', 'In a white shirt on a hot day.'] },
  { category: 'Everyday life', topic: 'Alarm clock', aliases: ['alarm'], question: 'Write a one-star review for it.', clues: ['Terrible bedside manners.', 'Completely ruined my dream.', 'Insists on having the last word.'] }
]

export const phases = ['role', 'answer', 'discussion', 'vote', 'guess', 'reveal'] as const
export type Phase = typeof phases[number]
export const seconds: Record<Phase, number> = { role: 5, answer: 25, discussion: 45, vote: 15, guess: 15, reveal: 10 }
export type Screen = Phase | 'home' | 'join' | 'lobby' | 'results'
export type Match = {
  screen: Screen, nickname: string, avatar: string, startFake: boolean, rounds: 3 | 5, deck: number[], fakes: number[], order: number[], round: number,
  deadline: number, answerDraft: string, answer: string, ballot: number | null, guess: string,
  messages: { text: string, at: number }[], totals: number[]
  correctVotes?: number[], escapes?: number[]
}
function shuffle(values: number[]) {
  const copy = [...values]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
export function fresh(previous: number[] = []): Match {
  const ids = shuffle(cases.map((_, i) => i))
  const deck = [...ids.filter(i => !previous.includes(i)), ...ids.filter(i => previous.includes(i))]
  return { screen: 'home', nickname: '', avatar: '🦊', startFake: false, rounds: 5, deck, fakes: [], order: [0,1,2,3], round: 0, deadline: 0,
    answerDraft: '', answer: '', ballot: null, guess: '', messages: [], totals: [0, 0, 0, 0] }
}
export function enter(m: Match, screen: Phase, now: number): Match {
  if (screen === 'role') {
    const last = m.fakes.at(-1)
    const candidates = shuffle([0,1,2,3]).filter(i => i !== last && (m.round > 0 || (m.startFake ? i === 0 : i !== 0)))
    const weights = candidates.map(i => 1 / (1 + m.fakes.filter(id => id === i).length))
    let draw = Math.random() * weights.reduce((a,b) => a+b, 0)
    const chosen = candidates.find((_, i) => (draw -= weights[i]) < 0) ?? candidates[0]
    m = { ...m, fakes: [...m.fakes, chosen], order: shuffle([0,1,2,3]) }
  }
  return { ...m, answerDraft: screen === 'answer' ? m.answerDraft : '', screen, deadline: now + seconds[screen] * 1000 }
}
export function fake(m: Match) { return m.fakes[m.round] ?? (m.startFake ? 0 : 2) }
export function names(m: Match) { return [m.nickname, 'Mira', 'Jules', 'Kit'] }
function normalized(text: string) {
  return text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
}
export function tally(votes: (number | null)[]) {
  const counts = votes.map((_, i) => votes.filter((v, voter) => v === i && voter !== i).length)
  const highest = Math.max(...counts)
  const leaders = counts.flatMap((n, i) => n === highest && n > 0 ? [i] : [])
  return { counts, caught: leaders.length === 1 ? leaders[0] : null }
}
export function fakeScore(escaped: boolean, correct: boolean) {
  return { points: Number(escaped) * 50 + Number(correct) * 50,
    reason: [escaped ? 'Escaped (+50)' : 'Caught (+0)', correct ? 'correct guess (+50)' : 'missed guess (+0)'].join(', ') }
}
export function outcome(m: Match) {
  const suspect = fake(m)
  const votes = [m.ballot, ...[1, 2, 3].map(i => i === suspect || i === (m.round + 1) % 4 ? (i + 1) % 4 : suspect)]
  const { counts, caught } = tally(votes)
  const file = cases[m.deck[m.round]]
  const guess = suspect === 0 ? m.guess : file.topic
  const correct = [file.topic, ...file.aliases].some(a => normalized(a) === normalized(guess))
  const scores = votes.map((v, i) => {
    if (i === 0 && !m.answer) return { points: 0, reason: 'No answer submitted' }
    if (i === suspect) return fakeScore(caught !== i, correct)
    if (v === null) return { points: 0, reason: 'Abstained' }
    return v === suspect ? { points: 100, reason: 'Identified the fake (+100)' }
      : { points: 0, reason: 'Voted for a Real Expert (+0)' }
  })
  return { counts, caught, guess, correct, scores, votes }
}
export function advance(m: Match, now: number): Match {
  if (m.screen === 'reveal') {
    if (m.round + 1 === m.rounds) return { ...m, screen: 'results', deadline: 0 }
    return enter({ ...m, round: m.round + 1, answerDraft: '', answer: '', messages: [], ballot: null, guess: '' }, 'role', now)
  }
  const index = phases.findIndex(p => p === m.screen)
  if (index < 0) return m
  const next = enter(m, phases[index + 1], now)
  if (next.screen === 'reveal') {
    const result = outcome(m)
    const faker = fake(m)
    next.totals = result.scores.map((s, i) => s.points + m.totals[i])
    next.correctVotes = result.votes.map((v,i) => (m.correctVotes?.[i] || 0) + Number(i !== faker && v === faker))
    next.escapes = result.votes.map((_,i) => (m.escapes?.[i] || 0) + Number(i === faker && result.caught !== faker))
  }
  return next
}
