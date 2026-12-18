import { describe, expect, it } from 'vitest'
import { getQuestion, QUESTION_BANK } from '../content/questions'
import { TOPICS } from '../content/topics'
import { EXAM_SECONDS } from './exam'
import { finishExam, formatClock, loadSession, saveSession, secondsLeft, startExam } from './examSession'
import { createRng } from './rng'

const T0 = 1_800_000_000_000

describe('exam session', () => {
  it('starts with 25 questions, 4 shuffled choices each, and no answers', () => {
    const s = startExam(QUESTION_BANK, TOPICS, T0, createRng(1))
    expect(s.qids).toHaveLength(25)
    expect(s.choices.every((c) => c.length === 4)).toBe(true)
    expect(s.answers.every((a) => a === null)).toBe(true)
  })

  it('counts down on the wall clock and stops at zero', () => {
    const s = startExam(QUESTION_BANK, TOPICS, T0, createRng(1))
    expect(secondsLeft(s, T0)).toBe(EXAM_SECONDS)
    expect(secondsLeft(s, T0 + 60_000)).toBe(EXAM_SECONDS - 60)
    expect(secondsLeft(s, T0 + 2 * EXAM_SECONDS * 1000)).toBe(0)
  })

  it('scores answers; unanswered counts as wrong', () => {
    const s = startExam(QUESTION_BANK, TOPICS, T0, createRng(2))
    s.qids.forEach((id, i) => {
      if (i < 18) s.answers[i] = getQuestion(id)!.correct
    })
    const r = finishExam(s, getQuestion, T0 + 600_000)
    expect(r).toMatchObject({ score: 18, total: 25, passed: true, timedOut: false, durationSec: 600 })
    expect(r.answers.filter((a) => a.chosen === null)).toHaveLength(7)
  })

  it('marks a timed-out exam', () => {
    const s = startExam(QUESTION_BANK, TOPICS, T0, createRng(3))
    const r = finishExam(s, getQuestion, T0 + (EXAM_SECONDS + 5) * 1000)
    expect(r.timedOut).toBe(true)
    expect(r.durationSec).toBe(EXAM_SECONDS)
  })

  it('saves and restores, and rejects sessions with unknown questions', () => {
    const s = startExam(QUESTION_BANK, TOPICS, T0, createRng(4))
    saveSession(s)
    expect(loadSession(getQuestion)).toEqual(s)
    saveSession({ ...s, qids: ['zzz-999', ...s.qids.slice(1)] })
    expect(loadSession(getQuestion)).toBeNull()
    saveSession(null)
    expect(loadSession(getQuestion)).toBeNull()
  })

  it('formats the clock', () => {
    expect(formatClock(1500)).toBe('25:00')
    expect(formatClock(65)).toBe('1:05')
  })
})
