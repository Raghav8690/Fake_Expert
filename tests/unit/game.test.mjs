import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('server prototype contains 30 distinct approved combinations', () => {
  const pack = JSON.parse(readFileSync(new URL('../../worker/content/topics.json',import.meta.url)))
  const questions = pack.flatMap(topic => topic.questions)
  assert.equal(new Set(questions.map(q => q.id)).size,30)
  assert.equal(new Set(pack.map(t => t.id)).size,pack.length)
})
