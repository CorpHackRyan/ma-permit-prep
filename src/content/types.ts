/**
 * Content model. Every fact shown to the student must trace back to the
 * Massachusetts Driver's Manual (rev. 08/2026) via `source`.
 */

export type TopicId =
  | 'licensing'
  | 'safety'
  | 'defensive'
  | 'violations'
  | 'alcohol'
  | 'speed-signals'
  | 'signs'
  | 'markings'
  | 'lanes-turns'
  | 'right-of-way'
  | 'sharing'
  | 'parking'
  | 'emergencies'

export interface Source {
  chapter: 1 | 2 | 3 | 4 | 5
  /** Printed page number in the manual. */
  page: number
  section: string
}

export interface Question {
  /** Stable id, e.g. "lic-007". Never reuse or renumber: progress is keyed on it. */
  id: string
  topic: TopicId
  prompt: string
  /** The correct answer. Choices are shuffled at runtime so position can't be memorized. */
  correct: string
  wrong: [string, string, string]
  /** Why the answer is right, in plain language. */
  explanation: string
  source: Source
  /** false = hidden from the app until a person checks it against the manual. */
  verified: boolean
  /** Road sign shown with the question. */
  signId?: string
  /** Scene diagram shown with the question. */
  diagramId?: string
}

export interface Topic {
  id: TopicId
  title: string
  /** One-line hook shown on topic cards. */
  blurb: string
  chapter: Source['chapter']
  /** Relative weight in mock exams. The manual says the exam stresses alcohol, suspensions, JOL, rules of the road, and signs. */
  examWeight: number
  emoji: string
}

/** Anything that can be asked as a 4-choice question (bank questions and generated sign quizzes). */
export interface QuizItem {
  id: string
  prompt: string
  correct: string
  wrong: readonly string[]
  explanation: string
  source: Source
  signId?: string
  diagramId?: string
  /** 'sign' = choices are sign ids, shown as pictures ("Which sign means…?"). */
  choiceKind?: 'text' | 'sign'
}
