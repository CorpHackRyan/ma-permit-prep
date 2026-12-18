import type { Question } from '../content/types'

/** Questions whose answer is a number: limits, distances, fines, ages, hours. The exam loves these. */
export function isNumberQuestion(q: Question): boolean {
  return /\d/.test(q.correct)
}

export const SPECIAL_MODES = {
  mixed: { title: 'Quick 10', emoji: '🎲' },
  numbers: { title: 'Numbers drill', emoji: '🔢' },
  saved: { title: 'Saved questions', emoji: '★' },
} as const

export type SpecialMode = keyof typeof SPECIAL_MODES

export function poolFor(mode: SpecialMode, bank: readonly Question[], starred: readonly string[]): Question[] {
  if (mode === 'numbers') return bank.filter(isNumberQuestion)
  if (mode === 'saved') {
    const set = new Set(starred)
    return bank.filter((q) => set.has(q.id))
  }
  return [...bank]
}
