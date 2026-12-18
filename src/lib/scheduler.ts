import type { Question, TopicId } from '../content/types'
import { defaultRng, shuffle, type Rng } from './rng'
import type { AnswerEvent } from './storage'

/**
 * Leitner-style memory boxes computed from the answer log (never stored),
 * so the formula can change without migrating data.
 *   box 0 = never answered, or just missed
 *   right the very first time → box 2 (one more right answer masters it)
 *   correct → box + 1 (max 5); wrong → back to box 0
 * A question is "mastered" at box ≥ MASTERED_BOX, so after a miss it takes
 * three right answers in a row to leave the review queue.
 */
export const MAX_BOX = 5
export const MASTERED_BOX = 3

export interface QuestionStats {
  box: number
  seen: number
  correct: number
  lastAt: number
  lastCorrect: boolean
  everMissed: boolean
}

export function computeStats(log: readonly AnswerEvent[]): Map<string, QuestionStats> {
  const stats = new Map<string, QuestionStats>()
  for (const e of log) {
    const s = stats.get(e.qid) ?? { box: 0, seen: 0, correct: 0, lastAt: 0, lastCorrect: false, everMissed: false }
    s.seen += 1
    s.lastAt = e.at
    s.lastCorrect = e.correct
    if (e.correct) {
      s.correct += 1
      s.box = s.seen === 1 ? 2 : Math.min(MAX_BOX, s.box + 1)
    } else {
      s.box = 0
      s.everMissed = true
    }
    stats.set(e.qid, s)
  }
  return stats
}

export function isMastered(s: QuestionStats | undefined): boolean {
  return !!s && s.box >= MASTERED_BOX
}

/** Questions that need review: missed at some point and not yet mastered. Weakest first. */
export function reviewQueue(bank: readonly Question[], stats: Map<string, QuestionStats>): Question[] {
  return bank
    .filter((q) => {
      const s = stats.get(q.id)
      return !!s && s.everMissed && !isMastered(s)
    })
    .sort((a, b) => {
      const sa = stats.get(a.id)!
      const sb = stats.get(b.id)!
      return sa.box - sb.box || sa.lastAt - sb.lastAt
    })
}

/**
 * Pick a practice set for a topic (or all topics): weak questions first,
 * then never-seen, then the rest by box, so mastered questions come up least.
 */
export function pickPracticeSet(
  bank: readonly Question[],
  stats: Map<string, QuestionStats>,
  options: { topic?: TopicId; size: number; rng?: Rng },
): Question[] {
  const rng = options.rng ?? defaultRng
  const pool = shuffle(
    bank.filter((q) => !options.topic || q.topic === options.topic),
    rng,
  )
  const rank = (q: Question) => {
    const s = stats.get(q.id)
    if (!s) return 1.5 // unseen: right after weak ones
    if (!s.lastCorrect) return 0
    return s.box + 1
  }
  return [...pool].sort((a, b) => rank(a) - rank(b)).slice(0, options.size)
}
