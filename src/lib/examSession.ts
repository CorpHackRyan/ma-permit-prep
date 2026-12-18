import type { Question, Topic } from '../content/types'
import { buildExam, EXAM_SECONDS, PASS_SCORE } from './exam'
import { defaultRng, shuffle, type Rng } from './rng'
import type { ExamResult } from './storage'

/** An exam in progress. Saved so leaving the app (or iOS killing it) doesn't lose it. */
export interface ExamSession {
  id: string
  startedAt: number
  qids: string[]
  /** Shuffled choices per question, fixed for the whole exam. */
  choices: string[][]
  answers: (string | null)[]
}

export const SESSION_KEY = 'ma-permit-prep:exam-in-progress'

export function startExam(bank: readonly Question[], topics: readonly Topic[], now: number, rng: Rng = defaultRng): ExamSession {
  const questions = buildExam(bank, topics, rng)
  return {
    id: `exam-${now}`,
    startedAt: now,
    qids: questions.map((q) => q.id),
    choices: questions.map((q) => shuffle([q.correct, ...q.wrong], rng)),
    answers: questions.map(() => null),
  }
}

/** Seconds left; the clock keeps running while the app is closed, like the real test. */
export function secondsLeft(session: ExamSession, now: number): number {
  return Math.max(0, EXAM_SECONDS - Math.floor((now - session.startedAt) / 1000))
}

export function finishExam(session: ExamSession, getQuestion: (id: string) => Question | undefined, now: number): ExamResult {
  const answers = session.qids.map((qid, i) => {
    const chosen = session.answers[i]
    return { qid, chosen, correct: chosen !== null && chosen === getQuestion(qid)?.correct }
  })
  const score = answers.filter((a) => a.correct).length
  const elapsed = Math.round((now - session.startedAt) / 1000)
  return {
    id: session.id,
    at: now,
    score,
    total: session.qids.length,
    passed: score >= PASS_SCORE,
    durationSec: Math.min(elapsed, EXAM_SECONDS),
    timedOut: elapsed >= EXAM_SECONDS,
    answers,
  }
}

export function loadSession(getQuestion: (id: string) => Question | undefined): ExamSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as ExamSession
    const valid =
      typeof s.startedAt === 'number' &&
      Array.isArray(s.qids) &&
      Array.isArray(s.answers) &&
      Array.isArray(s.choices) &&
      s.qids.length === s.answers.length &&
      s.qids.every((id) => getQuestion(id))
    return valid ? s : null
  } catch {
    return null
  }
}

export function saveSession(s: ExamSession | null): void {
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s))
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore: the exam still works in memory
  }
}

export function formatClock(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}
