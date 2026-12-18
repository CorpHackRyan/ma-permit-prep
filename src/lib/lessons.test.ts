import { describe, expect, it } from 'vitest'
import { QUESTION_BANK } from '../content/questions'
import { TOPICS } from '../content/topics'
import { buildLesson } from './lessons'

describe('buildLesson', () => {
  it('builds a non-empty lesson for every topic, in manual page order', () => {
    for (const t of TOPICS) {
      const lesson = buildLesson(QUESTION_BANK, t.id)
      expect(lesson.length, t.id).toBeGreaterThan(0)
      const pages = lesson.map((s) => s.firstPage)
      expect(pages).toEqual([...pages].sort((a, b) => a - b))
    }
  })

  it('never repeats a fact', () => {
    const facts = TOPICS.flatMap((t) => buildLesson(QUESTION_BANK, t.id).flatMap((s) => s.facts.map((f) => f.text)))
    expect(new Set(facts).size).toBe(facts.length)
  })

  it('only uses verified questions passed in', () => {
    const ids = new Set(QUESTION_BANK.map((q) => q.id))
    const facts = buildLesson(QUESTION_BANK, 'signs').flatMap((s) => s.facts)
    expect(facts.every((f) => ids.has(f.qid))).toBe(true)
  })
})
