import { createContext, useContext } from 'react'
import type { Level } from '../lib/gamify'
import type { Readiness } from '../lib/progress'
import type { QuestionStats } from '../lib/scheduler'
import type { SoundName } from '../lib/sound'
import type { AnswerMode, AppState, ExamResult, Settings } from '../lib/storage'

export interface Celebration {
  id: string
  kind: 'levelUp' | 'badge' | 'streak'
  emoji: string
  title: string
  detail: string
}

export interface ProgressValue {
  state: AppState
  stats: Map<string, QuestionStats>
  xp: number
  level: Level
  streak: number
  today: number
  readiness: Readiness
  /** Current time, refreshed every minute so streaks and "today" roll over at midnight. */
  now: number
  /** Badges earned: computed live from progress (so restored backups count) plus any already stored. */
  badgeIds: ReadonlySet<string>
  recordAnswer: (qid: string, correct: boolean, mode: AnswerMode) => void
  recordExam: (result: ExamResult) => void
  updateSettings: (patch: Partial<Settings>) => void
  toggleChecklist: (docId: string) => void
  toggleStar: (qid: string) => void
  /** Records a finished Lightning Round; returns true for a new best. */
  recordLightning: (score: number) => boolean
  replaceState: (next: AppState) => void
  resetProgress: () => void
  play: (sound: SoundName) => void
  celebrations: Celebration[]
  dismissCelebration: (id: string) => void
}

export const ProgressContext = createContext<ProgressValue | null>(null)

export function useProgress(): ProgressValue {
  const value = useContext(ProgressContext)
  if (!value) throw new Error('useProgress must be used inside <ProgressProvider>')
  return value
}
