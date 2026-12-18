import { describe, expect, it } from 'vitest'
import { QUESTION_BANK } from '../content/questions'
import { TOPICS } from '../content/topics'
import { answeredToday, earnedBadgeIds, levelFor, streak, totalXp, XP, xpForLevel } from './gamify'
import { computeStats } from './scheduler'
import { emptyState, type AppState } from './storage'

const DAY = 86_400_000
const NOW = new Date(2027, 0, 15, 12).getTime()

function stateWith(answers: AppState['answers'], exams: AppState['exams'] = []): AppState {
  return { ...emptyState(), answers, exams }
}

describe('totalXp', () => {
  it('counts a question’s correct answer once per day (no farming)', () => {
    const s = stateWith([
      { qid: 'lic-001', correct: true, at: NOW, mode: 'practice' },
      { qid: 'lic-001', correct: true, at: NOW + 1000, mode: 'practice' },
      { qid: 'lic-001', correct: true, at: NOW + 2000, mode: 'practice' },
    ])
    // one correct (10) + mastered bonus (25)
    expect(totalXp(s, computeStats(s.answers))).toBe(XP.correct + XP.mastered)
  })

  it('awards exam completion and pass bonuses', () => {
    const exam = { id: 'e', at: NOW, score: 20, total: 25, passed: true, durationSec: 600, timedOut: false, answers: [] }
    const s = stateWith([], [exam, { ...exam, id: 'f', score: 10, passed: false }])
    expect(totalXp(s, new Map())).toBe(2 * XP.examFinished + XP.examPassed)
  })
})

describe('levelFor', () => {
  it('starts at level 1 and climbs at the thresholds', () => {
    expect(levelFor(0)).toMatchObject({ level: 1, name: 'Learner' })
    expect(levelFor(xpForLevel(2) - 1).level).toBe(1)
    expect(levelFor(xpForLevel(2)).level).toBe(2)
    expect(levelFor(1e9)).toMatchObject({ level: 10, maxed: true })
  })
})

describe('streak', () => {
  const at = (daysAgo: number) => ({ qid: 'x', correct: true, at: NOW - daysAgo * DAY, mode: 'practice' as const })

  it('counts consecutive days ending today', () => {
    expect(streak(stateWith([at(0), at(1), at(2), at(4)]), NOW)).toBe(3)
  })

  it('stays alive if you studied yesterday but not yet today', () => {
    expect(streak(stateWith([at(1), at(2)]), NOW)).toBe(2)
  })

  it('is zero after a missed day', () => {
    expect(streak(stateWith([at(2), at(3)]), NOW)).toBe(0)
  })

  it('answeredToday counts only today', () => {
    expect(answeredToday(stateWith([at(0), at(0), at(1)]), NOW)).toBe(2)
  })
})

describe('badges', () => {
  it('earns first-answer and first-pass from real activity', () => {
    const exam = { id: 'e', at: NOW, score: 18, total: 25, passed: true, durationSec: 600, timedOut: false, answers: [] }
    const s = stateWith([{ qid: QUESTION_BANK[0].id, correct: true, at: NOW, mode: 'practice' }], [exam])
    const ids = earnedBadgeIds({ state: s, stats: computeStats(s.answers), bank: QUESTION_BANK, topics: TOPICS, nowMs: NOW })
    expect(ids).toEqual(expect.arrayContaining(['first-answer', 'first-exam', 'first-pass']))
    expect(ids).not.toContain('perfect')
  })

  it('earns Speed Demon from a 10+ lightning round', () => {
    const ctx = (best: number) => ({ state: { ...stateWith([]), lightningBest: best }, stats: new Map(), bank: QUESTION_BANK, topics: TOPICS, nowMs: NOW })
    expect(earnedBadgeIds(ctx(10))).toContain('speed-demon')
    expect(earnedBadgeIds(ctx(9))).not.toContain('speed-demon')
  })

  it('earns comeback only after a fail then a pass', () => {
    const fail = { id: 'a', at: NOW - DAY, score: 12, total: 25, passed: false, durationSec: 600, timedOut: false, answers: [] }
    const pass = { ...fail, id: 'b', at: NOW, score: 19, passed: true }
    const ctx = (exams: AppState['exams']) => ({ state: stateWith([], exams), stats: new Map(), bank: QUESTION_BANK, topics: TOPICS, nowMs: NOW })
    expect(earnedBadgeIds(ctx([fail, pass]))).toContain('comeback')
    expect(earnedBadgeIds(ctx([pass, { ...fail, at: NOW + DAY }]))).not.toContain('comeback')
  })
})
