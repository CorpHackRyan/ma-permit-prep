import type { Question, Topic, TopicId } from '../content/types'
import { daysUntil } from './dates'
import { PASS_SCORE } from './exam'
import { isMastered, type QuestionStats } from './scheduler'
import type { ExamResult } from './storage'

export interface TopicProgress {
  topic: TopicId
  total: number
  seen: number
  mastered: number
  /** 0–100 */
  percent: number
}

export function topicProgress(bank: readonly Question[], stats: Map<string, QuestionStats>, topic: TopicId): TopicProgress {
  const qs = bank.filter((q) => q.topic === topic)
  const seen = qs.filter((q) => stats.has(q.id)).length
  const mastered = qs.filter((q) => isMastered(stats.get(q.id))).length
  return { topic, total: qs.length, seen, mastered, percent: qs.length ? Math.round((mastered / qs.length) * 100) : 0 }
}

/** 90% of 25 rounds up to 23 correct. */
export const READY_SCORE = 23
export const READY_STREAK = 3

export interface Readiness {
  /** 0–100 */
  score: number
  ready: boolean
  label: string
  /** Mock exams in a row (most recent first) at READY_SCORE or better. */
  strongExamsInARow: number
}

export function readiness(
  bank: readonly Question[],
  topics: readonly Topic[],
  stats: Map<string, QuestionStats>,
  exams: readonly ExamResult[],
): Readiness {
  const totalWeight = topics.reduce((s, t) => s + t.examWeight, 0)
  const mastery = topics.reduce((s, t) => s + (topicProgress(bank, stats, t.id).percent / 100) * t.examWeight, 0) / (totalWeight || 1)

  const recent = [...exams].sort((a, b) => b.at - a.at).slice(0, 3)
  const examAvg = recent.length ? recent.reduce((s, e) => s + e.score / e.total, 0) / recent.length : 0

  let strong = 0
  for (const e of [...exams].sort((a, b) => b.at - a.at)) {
    if (e.score >= READY_SCORE) strong += 1
    else break
  }

  const score = Math.round(100 * (recent.length ? 0.5 * mastery + 0.5 * examAvg : 0.5 * mastery))
  const ready = strong >= READY_STREAK && mastery >= 0.6
  const label = ready
    ? 'Exam ready!'
    : score >= 75
      ? 'Almost there'
      : score >= 45
        ? 'Getting there'
        : score >= 15
          ? 'Building up'
          : 'Just starting'
  return { score: ready ? Math.max(score, 90) : Math.min(score, 89), ready, label, strongExamsInARow: strong }
}

export interface Pace {
  daysLeft: number
  remaining: number
  /** Suggested new/weak questions per day to master everything 3 days early. */
  perDay: number
  past: boolean
}

export function pace(testDate: string, nowMs: number, bank: readonly Question[], stats: Map<string, QuestionStats>): Pace {
  const daysLeft = daysUntil(testDate, nowMs)
  const remaining = bank.filter((q) => !isMastered(stats.get(q.id))).length
  const studyDays = Math.max(1, daysLeft - 3)
  return { daysLeft, remaining, perDay: remaining === 0 ? 0 : Math.ceil(remaining / studyDays), past: daysLeft < 0 }
}

export function passedExams(exams: readonly ExamResult[]): number {
  return exams.filter((e) => e.score >= PASS_SCORE).length
}
