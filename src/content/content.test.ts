import { describe, expect, it } from 'vitest'
import { DIAGRAMS, DIAGRAM_IDS } from './diagrams/catalog'
import { DRAWN_DIAGRAM_IDS } from './diagrams/Diagram'
import { ALL_QUESTIONS, QUESTION_BANK } from './questions'
import { DRAWN_SIGN_IDS } from './signs/RoadSign'
import { SIGNS, SIGN_IDS } from './signs/catalog'
import { TOPICS } from './topics'
import type { Question } from './types'
import { validateQuestions, type ValidationContext } from './validate'

const ctx: ValidationContext = {
  topicIds: new Set(TOPICS.map((t) => t.id)),
  signIds: SIGN_IDS,
  diagramIds: DIAGRAM_IDS,
}

const good: Question = {
  id: 'lic-900',
  topic: 'licensing',
  prompt: 'p',
  correct: 'a',
  wrong: ['b', 'c', 'd'],
  explanation: 'e',
  source: { chapter: 1, page: 3, section: 's' },
  verified: true,
}

describe('question bank', () => {
  it('passes every content rule', () => {
    expect(validateQuestions(ALL_QUESTIONS, ctx)).toEqual([])
  })

  it('has at least 250 verified questions, and every topic has at least 10', () => {
    expect(QUESTION_BANK.length).toBeGreaterThanOrEqual(250)
    for (const topic of TOPICS) {
      expect(QUESTION_BANK.filter((q) => q.topic === topic.id).length, topic.id).toBeGreaterThanOrEqual(10)
    }
  })

  it('draws every sign and diagram in the catalogs', () => {
    for (const s of SIGNS) expect(DRAWN_SIGN_IDS.has(s.id), s.id).toBe(true)
    for (const dg of DIAGRAMS) expect(DRAWN_DIAGRAM_IDS.has(dg.id), dg.id).toBe(true)
  })

  it('has at least 55 manual signs for flashcards', () => {
    expect(SIGNS.filter((s) => s.inManual).length).toBeGreaterThanOrEqual(55)
  })
})

describe('validateQuestions', () => {
  const run = (overrides: Partial<Question>) => validateQuestions([{ ...good, ...overrides }], ctx)

  it('accepts a well-formed question', () => {
    expect(run({})).toEqual([])
  })

  it.each([
    ['bad id', { id: 'x1' }, 'id must look like'],
    ['wrong prefix', { id: 'sgn-001' }, 'prefix'],
    ['duplicate choice', { wrong: ['a', 'c', 'd'] as [string, string, string] }, 'duplicate answer'],
    ['page outside chapter', { source: { chapter: 1 as const, page: 90, section: 's' } }, 'outside chapter'],
    ['missing section', { source: { chapter: 1 as const, page: 3, section: ' ' } }, 'missing source section'],
    ['unknown sign', { signId: 'nope' }, 'unknown signId'],
    ['unknown diagram', { diagramId: 'nope' }, 'unknown diagramId'],
    ['all of the above', { correct: 'All of the above' }, 'shuffled'],
  ])('rejects %s', (_name, overrides, message) => {
    expect(run(overrides).join('\n')).toContain(message)
  })

  it('rejects duplicate ids', () => {
    expect(validateQuestions([good, good], ctx).join('\n')).toContain('duplicate id')
  })
})
