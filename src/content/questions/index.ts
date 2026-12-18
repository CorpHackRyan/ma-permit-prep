import type { Question } from '../types'
import { alcoholQuestions } from './alcohol'
import { defensiveQuestions } from './defensive'
import { emergenciesQuestions } from './emergencies'
import { lanesTurnsQuestions } from './lanesTurns'
import { licensingQuestions } from './licensing'
import { markingsQuestions } from './markings'
import { parkingQuestions } from './parking'
import { rightOfWayQuestions } from './rightOfWay'
import { safetyQuestions } from './safety'
import { sharingQuestionsCh2 } from './sharing'
import { sharingQuestionsCh4 } from './sharing4'
import { signsQuestions } from './signs'
import { speedSignalsQuestions } from './speedSignals'
import { violationsQuestions } from './violations'

/** Every question, verified or not. Use `QUESTION_BANK` in the app. */
export const ALL_QUESTIONS: readonly Question[] = [
  ...licensingQuestions,
  ...safetyQuestions,
  ...defensiveQuestions,
  ...violationsQuestions,
  ...alcoholQuestions,
  ...speedSignalsQuestions,
  ...signsQuestions,
  ...markingsQuestions,
  ...lanesTurnsQuestions,
  ...rightOfWayQuestions,
  ...sharingQuestionsCh2,
  ...sharingQuestionsCh4,
  ...parkingQuestions,
  ...emergenciesQuestions,
]

/** Only questions checked against the manual. This is what the student sees. */
export const QUESTION_BANK: readonly Question[] = ALL_QUESTIONS.filter((q) => q.verified)

const byId = new Map(ALL_QUESTIONS.map((q) => [q.id, q]))

export function getQuestion(id: string): Question | undefined {
  return byId.get(id)
}
