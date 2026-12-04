import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fresh, enter, advance, outcome, fake, fakeScore, tally, seconds } from '../../src/game.ts'

for (const rounds of [3, 5]) {
  test(rounds + '-round practice keeps roles and topics valid', () => {
    let m = enter({ ...fresh(), rounds, startFake: rounds === 3 }, 'role', 1000)
    assert.equal(fake(m) === 0, rounds === 3)
    assert.equal(new Set(m.deck.slice(0, rounds)).size, rounds)
    let previous = -1
    let time = 1000
    for (let r = 0; r < rounds; r++) {
      assert.notEqual(fake(m), previous)
      previous = fake(m)
      for (const [phase, duration] of Object.entries(seconds)) {
        assert.equal(m.screen, phase)
        time += duration * 1000
        assert.equal(m.deadline, time)
        m = advance(m, time)
      }
    }
    assert.equal(time - 1000, rounds * 115_000)
    assert.equal(m.screen, 'results')
    assert.equal(m.totals[0], 0)
    const used = m.deck.slice(0, rounds)
    assert.ok(fresh(used).deck.slice(0, rounds).every(i => !used.includes(i)))
  })
}
test('ties, empty ballots and self-votes catch nobody', () => {
  for (const votes of [[1,0,1,0],[null,null,null,null],[0,1,2,3]]) assert.equal(tally(votes).caught,null)
})
test('fake rewards are independent', () => {
  for (const [escaped,correct,points] of [[true,true,100],[false,true,50],[true,false,50],[false,false,0]]) {
    assert.equal(fakeScore(escaped,correct).points,points)
  }
})
test('alias accepted, caught fake scored once and missing answer overrides rewards', () => {
  const m = { ...fresh(), deck: [0], screen: 'guess', fakes: [0], guess: ' WI fi ', answer: 'During meetings.' }
  const reveal = advance(m,0)
  assert.equal(reveal.totals[0],50)
  assert.equal(advance(reveal,10_000).totals[0],50)
  assert.equal(outcome({...m,guess:'router'}).scores[0].points,0)
  assert.equal(outcome({...m,answer:''}).scores[0].points,0)
})
test('expert gets points only for a correct personal vote', () => {
  const m = { ...fresh(), fakes:[2], answer:'During meetings.' }
  for (const [ballot,points] of [[2,100],[1,0],[null,0]]) assert.equal(outcome({...m,ballot}).scores[0].points,points)
})
test('server prototype contains 30 distinct approved combinations', () => {
  const pack = JSON.parse(readFileSync(new URL('../../worker/content/topics.json',import.meta.url)))
  const questions = pack.flatMap(topic => topic.questions)
  assert.equal(new Set(questions.map(q => q.id)).size,30)
  assert.equal(new Set(pack.map(t => t.id)).size,pack.length)
})
