import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pairs } from '../../worker/content/pairs.ts'
import { questions } from '../../worker/content/questions.ts'

test('server prototype contains 30 distinct approved combinations', () => {
  const pack = JSON.parse(readFileSync(new URL('../../worker/content/topics.json',import.meta.url)))
  const questions = pack.flatMap(topic => topic.questions)
  assert.equal(new Set(questions.map(q => q.id)).size,30)
  assert.equal(new Set(pack.map(t => t.id)).size,pack.length)
})

test('live pairs have distinct topics and enough shared questions for five rounds', () => {
  const topics = new Set()
  const prompts = Object.values(questions).flat()
  assert.equal(new Set(prompts).size, prompts.length)
  assert.deepEqual(new Set(pairs.map(([, , theme]) => theme)), new Set(Object.keys(questions)))
  for (const [left, right, theme] of pairs) {
    assert.ok(questions[theme].length >= 5, theme)
    for (const topic of [left, right]) {
      const name = topic.trim().toLowerCase()
      assert.ok(name && !topics.has(name), topic)
      topics.add(name)
      for (const prompt of questions[theme]) {
        assert.ok(prompt.trim() && !prompt.toLowerCase().includes(name), `${topic} in ${prompt}`)
      }
    }
  }
})
