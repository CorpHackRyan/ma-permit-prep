/** Versioned localStorage persistence for everything the student does. */

export type AnswerMode = 'practice' | 'exam' | 'review' | 'signs' | 'lightning'

export interface AnswerEvent {
  qid: string
  correct: boolean
  at: number
  mode: AnswerMode
}

export interface ExamAnswer {
  qid: string
  /** The choice text picked, or null if unanswered. */
  chosen: string | null
  correct: boolean
}

export interface ExamResult {
  id: string
  at: number
  score: number
  total: number
  passed: boolean
  durationSec: number
  timedOut: boolean
  answers: ExamAnswer[]
}

export interface Settings {
  soundOn: boolean
  /** "YYYY-MM-DD" or null when not set. */
  testDate: string | null
  /** Questions per day for the daily goal ring. */
  dailyGoal: number
}

export interface AppState {
  version: 1
  answers: AnswerEvent[]
  exams: ExamResult[]
  settings: Settings
  /** Get Ready document checklist: doc id → checked. */
  checklist: Record<string, boolean>
  /** Badge id → time earned (ms). Stored so "new badge" moments fire once. */
  badges: Record<string, number>
  /** Questions she saved to come back to. */
  starred: string[]
  /** Best Lightning Round score (correct answers in 60 seconds). */
  lightningBest: number
}

export const STORAGE_KEY = 'ma-permit-prep:v1'

export const DEFAULT_SETTINGS: Settings = {
  soundOn: true,
  testDate: null,
  dailyGoal: 20,
}

export function emptyState(): AppState {
  return { version: 1, answers: [], exams: [], settings: { ...DEFAULT_SETTINGS }, checklist: {}, badges: {}, starred: [], lightningBest: 0 }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

/** Accepts anything (parsed JSON) and returns a valid AppState, keeping what it can. */
export function normalizeState(raw: unknown): AppState {
  const base = emptyState()
  if (!isRecord(raw) || raw.version !== 1) return base

  const answers = Array.isArray(raw.answers)
    ? raw.answers.filter(
        (a): a is AnswerEvent => isRecord(a) && typeof a.qid === 'string' && typeof a.correct === 'boolean' && typeof a.at === 'number',
      )
    : []
  const exams = Array.isArray(raw.exams)
    ? raw.exams.filter((e): e is ExamResult => isRecord(e) && typeof e.score === 'number' && typeof e.at === 'number' && Array.isArray(e.answers))
    : []
  const s = isRecord(raw.settings) ? raw.settings : {}
  const settings: Settings = {
    soundOn: typeof s.soundOn === 'boolean' ? s.soundOn : base.settings.soundOn,
    testDate: typeof s.testDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.testDate) ? s.testDate : null,
    dailyGoal: typeof s.dailyGoal === 'number' && s.dailyGoal >= 5 && s.dailyGoal <= 200 ? Math.round(s.dailyGoal) : base.settings.dailyGoal,
  }
  const checklist = isRecord(raw.checklist)
    ? Object.fromEntries(Object.entries(raw.checklist).filter(([, v]) => typeof v === 'boolean')) as Record<string, boolean>
    : {}
  const badges = isRecord(raw.badges)
    ? Object.fromEntries(Object.entries(raw.badges).filter(([, v]) => typeof v === 'number')) as Record<string, number>
    : {}

  const starred = Array.isArray(raw.starred) ? [...new Set(raw.starred.filter((x): x is string => typeof x === 'string'))] : []
  const lightningBest = typeof raw.lightningBest === 'number' && raw.lightningBest >= 0 ? Math.floor(raw.lightningBest) : 0

  return { version: 1, answers, exams, settings, checklist, badges, starred, lightningBest }
}

export function loadState(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): AppState {
  try {
    const text = storage?.getItem(STORAGE_KEY)
    return text ? normalizeState(JSON.parse(text)) : emptyState()
  } catch {
    return emptyState()
  }
}

export function saveState(state: AppState, storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage): boolean {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    // Quota exceeded or private mode: keep running in memory.
    return false
  }
}

/** For the backup/export button. */
export function exportState(state: AppState): string {
  return JSON.stringify(state, null, 2)
}

/** Returns null if the text isn't a usable backup. */
export function importState(text: string): AppState | null {
  try {
    const parsed: unknown = JSON.parse(text)
    if (!isRecord(parsed) || parsed.version !== 1) return null
    return normalizeState(parsed)
  } catch {
    return null
  }
}
