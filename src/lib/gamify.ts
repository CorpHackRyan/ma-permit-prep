import type { Question, Topic } from '../content/types'
import { addDays, dayKey } from './dates'
import { PASS_SCORE } from './exam'
import { topicProgress } from './progress'
import { isNumberQuestion } from './pools'
import { isMastered, reviewQueue, type QuestionStats } from './scheduler'
import type { AppState } from './storage'

/*
 * Everything here is derived from real learning (correct answers, mastered
 * questions, finished exams). Answering the same question again on the same
 * day earns nothing, so XP can't be farmed by tapping.
 */

export const XP = {
  correct: 10,
  attempt: 2,
  mastered: 25,
  examFinished: 50,
  examPassed: 100,
} as const

export function totalXp(state: AppState, stats: Map<string, QuestionStats>): number {
  const counted = new Set<string>()
  let xp = 0
  for (const a of state.answers) {
    const key = `${a.qid}@${dayKey(a.at)}`
    if (a.correct) {
      if (!counted.has(`${key}:c`)) {
        counted.add(`${key}:c`)
        xp += XP.correct
      }
    } else if (!counted.has(`${key}:w`)) {
      counted.add(`${key}:w`)
      xp += XP.attempt
    }
  }
  for (const s of stats.values()) if (isMastered(s)) xp += XP.mastered
  for (const e of state.exams) {
    xp += XP.examFinished
    if (e.score >= PASS_SCORE) xp += XP.examPassed
  }
  return xp
}

const LEVEL_NAMES = [
  'Learner',
  'Parking Lot Pro',
  'Side Street Scout',
  'Crosswalk Captain',
  'Rotary Rookie',
  'Signal Sage',
  'Turnpike Trainee',
  'Highway Hero',
  'Road Scholar',
  'Permit Legend',
] as const

/** XP needed to reach level n (1-based): 0, 150, 450, 900, 1500, … */
export function xpForLevel(n: number): number {
  return (150 * (n - 1) * n) / 2
}

export interface Level {
  level: number
  name: string
  xp: number
  /** XP into the current level and size of the level, for the progress bar. */
  into: number
  span: number
  maxed: boolean
}

export function levelFor(xp: number): Level {
  let level = 1
  while (level < LEVEL_NAMES.length && xp >= xpForLevel(level + 1)) level += 1
  const maxed = level === LEVEL_NAMES.length
  const start = xpForLevel(level)
  const span = maxed ? 1 : xpForLevel(level + 1) - start
  return { level, name: LEVEL_NAMES[level - 1], xp, into: maxed ? 1 : xp - start, span, maxed }
}

/** Days in a row (ending today, or yesterday if nothing yet today) with at least one answer. */
export function streak(state: AppState, nowMs: number): number {
  const days = new Set(state.answers.map((a) => dayKey(a.at)))
  let day = dayKey(nowMs)
  if (!days.has(day)) day = addDays(day, -1)
  let n = 0
  while (days.has(day)) {
    n += 1
    day = addDays(day, -1)
  }
  return n
}

export function answeredToday(state: AppState, nowMs: number): number {
  const today = dayKey(nowMs)
  return state.answers.filter((a) => dayKey(a.at) === today).length
}

export interface BadgeContext {
  state: AppState
  stats: Map<string, QuestionStats>
  bank: readonly Question[]
  topics: readonly Topic[]
  nowMs: number
}

export interface Badge {
  id: string
  emoji: string
  title: string
  description: string
  earned: (ctx: BadgeContext) => boolean
}

const correctCount = (ctx: BadgeContext) => ctx.state.answers.filter((a) => a.correct).length
const topicMastered = (ctx: BadgeContext, id: Topic['id'], pct: number) => topicProgress(ctx.bank, ctx.stats, id).percent >= pct

export const BADGES: readonly Badge[] = [
  { id: 'first-answer', emoji: '🔑', title: 'Keys in the Ignition', description: 'Answer your first question', earned: (c) => c.state.answers.length > 0 },
  { id: 'correct-50', emoji: '🚗', title: 'Rolling', description: 'Get 50 answers right', earned: (c) => correctCount(c) >= 50 },
  { id: 'correct-250', emoji: '🛣️', title: 'Cruising', description: 'Get 250 answers right', earned: (c) => correctCount(c) >= 250 },
  { id: 'correct-1000', emoji: '🏁', title: 'Thousand Miles', description: 'Get 1,000 answers right', earned: (c) => correctCount(c) >= 1000 },
  { id: 'streak-3', emoji: '🔥', title: 'On a Roll', description: 'Study 3 days in a row', earned: (c) => streak(c.state, c.nowMs) >= 3 },
  { id: 'streak-7', emoji: '⚡', title: 'Full Week', description: 'Study 7 days in a row', earned: (c) => streak(c.state, c.nowMs) >= 7 },
  { id: 'streak-14', emoji: '🌟', title: 'Unstoppable', description: 'Study 14 days in a row', earned: (c) => streak(c.state, c.nowMs) >= 14 },
  { id: 'first-exam', emoji: '📝', title: 'Test Drive', description: 'Finish a mock exam', earned: (c) => c.state.exams.length > 0 },
  { id: 'first-pass', emoji: '✅', title: 'Passed!', description: 'Pass a mock exam (18+)', earned: (c) => c.state.exams.some((e) => e.score >= PASS_SCORE) },
  { id: 'perfect', emoji: '💯', title: 'Perfect Score', description: 'Get 25/25 on a mock exam', earned: (c) => c.state.exams.some((e) => e.score === e.total) },
  {
    id: 'comeback',
    emoji: '💪',
    title: 'Comeback',
    description: 'Pass a mock exam after failing one',
    earned: (c) => {
      const sorted = [...c.state.exams].sort((a, b) => a.at - b.at)
      const firstFail = sorted.findIndex((e) => e.score < PASS_SCORE)
      return firstFail >= 0 && sorted.slice(firstFail + 1).some((e) => e.score >= PASS_SCORE)
    },
  },
  { id: 'sign-master', emoji: '🛑', title: 'Sign Master', description: 'Master 80% of the road sign questions', earned: (c) => topicMastered(c, 'signs', 80) },
  { id: 'alcohol-ace', emoji: '🧠', title: 'Zero Tolerance', description: 'Master 80% of Alcohol & Drugs', earned: (c) => topicMastered(c, 'alcohol', 80) },
  { id: 'jol-expert', emoji: '🪪', title: 'JOL Expert', description: 'Master 80% of Permits & JOL', earned: (c) => topicMastered(c, 'licensing', 80) },
  { id: 'rotary-royalty', emoji: '🔄', title: 'Rotary Royalty', description: 'Master 80% of Right-of-Way', earned: (c) => topicMastered(c, 'right-of-way', 80) },
  { id: 'speed-demon', emoji: '⚡', title: 'Speed Demon', description: 'Get 10 right in a Lightning Round', earned: (c) => c.state.lightningBest >= 10 },
  {
    id: 'number-cruncher',
    emoji: '🔢',
    title: 'Number Cruncher',
    description: 'Master 80% of the number questions',
    earned: (c) => {
      const nums = c.bank.filter(isNumberQuestion)
      return nums.length > 0 && nums.filter((q) => isMastered(c.stats.get(q.id))).length / nums.length >= 0.8
    },
  },
  {
    id: 'explorer',
    emoji: '🧭',
    title: 'Explorer',
    description: 'Try a question from every topic',
    earned: (c) => c.topics.every((t) => c.bank.some((q) => q.topic === t.id && c.stats.has(q.id))),
  },
  {
    id: 'review-cleared',
    emoji: '🧹',
    title: 'Clean Slate',
    description: 'Clear every missed question from review (after missing 10+)',
    earned: (c) => [...c.stats.values()].filter((s) => s.everMissed).length >= 10 && reviewQueue(c.bank, c.stats).length === 0,
  },
]

export function earnedBadgeIds(ctx: BadgeContext): string[] {
  return BADGES.filter((b) => b.earned(ctx)).map((b) => b.id)
}
