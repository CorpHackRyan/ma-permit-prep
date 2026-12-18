import { describe, expect, it } from 'vitest'
import { QUESTION_BANK } from '../content/questions'
import { TOPICS } from '../content/topics'
import { pace, READY_SCORE, readiness, topicProgress } from './progress'
import { computeStats } from './scheduler'
import type { AnswerEvent, ExamResult } from './storage'

const NOW = new Date(2027, 0, 1, 9).getTime()
const exam = (score: number, at: number): ExamResult => ({ id: String(at), at, score, total: 25, passed: score >= 18, durationSec: 900, timedOut: false, answers: [] })

function masterAll(): AnswerEvent[] {
  return QUESTION_BANK.flatMap((q, i) => [
    { qid: q.id, correct: true, at: i * 2, mode: 'practice' as const },
    { qid: q.id, correct: true, at: i * 2 + 1, mode: 'practice' as const },
  ])
}

describe('topicProgress', () => {
  it('is 0% with no answers and 100% when all mastered', () => {
    expect(topicProgress(QUESTION_BANK, new Map(), 'signs').percent).toBe(0)
    expect(topicProgress(QUESTION_BANK, computeStats(masterAll()), 'signs').percent).toBe(100)
  })
})

describe('readiness', () => {
  it('is not ready without strong mock exams, even with full mastery', () => {
    const r = readiness(QUESTION_BANK, TOPICS, computeStats(masterAll()), [])
    expect(r.ready).toBe(false)
    expect(r.score).toBeLessThan(90)
  })

  it('is ready after three strong exams in a row plus mastery', () => {
    const exams = [exam(READY_SCORE, 1), exam(24, 2), exam(25, 3)]
    const r = readiness(QUESTION_BANK, TOPICS, computeStats(masterAll()), exams)
    expect(r).toMatchObject({ ready: true, label: 'Exam ready!', strongExamsInARow: 3 })
  })

  it('a recent weak exam breaks the streak', () => {
    const exams = [exam(25, 1), exam(25, 2), exam(25, 3), exam(15, 4)]
    expect(readiness(QUESTION_BANK, TOPICS, computeStats(masterAll()), exams).ready).toBe(false)
  })
})

describe('pace', () => {
  it('spreads unmastered questions over the days left, finishing 3 days early', () => {
    const p = pace('2027-02-10', NOW, QUESTION_BANK, new Map())
    expect(p.daysLeft).toBe(40)
    expect(p.remaining).toBe(QUESTION_BANK.length)
    expect(p.perDay).toBe(Math.ceil(QUESTION_BANK.length / 37))
    expect(p.past).toBe(false)
  })

  it('flags a past date', () => {
    expect(pace('2026-12-01', NOW, QUESTION_BANK, new Map()).past).toBe(true)
  })
})
