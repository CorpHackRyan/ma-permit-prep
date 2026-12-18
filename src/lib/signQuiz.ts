import type { SignMeta } from '../content/signs/catalog'
import type { QuizItem } from '../content/types'
import { defaultRng, shuffle, type Rng } from './rng'

/** Signs whose meanings overlap enough that one can't be a wrong answer for another. */
export const CONFUSABLE: readonly (readonly string[])[] = [
  ['stop', 'all-way', 'signal-flashing-red'],
  ['do-not-pass', 'no-passing-zone'],
  ['school-zone', 'school-crossing', 'playground', 'pedestrian-crossing', 'school-speed-20'],
  ['left-lane-must-turn-left', 'left-only'],
  ['railroad-advance', 'railroad-crossbuck', 'yield'],
  ['right-lane-ends', 'road-narrows', 'merge'],
  ['signal-flashing-yellow', 'signal-flashing-yellow-arrow', 'signal-yellow'],
  ['turn-right', 'curve-right', 'winding-road'],
  ['road-work-ahead', 'flagger-ahead'],
]

function confusable(a: string, b: string): boolean {
  return CONFUSABLE.some((g) => g.includes(a) && g.includes(b))
}

export const signQuizId = (signId: string) => `sign:${signId}`

/** "What does this sign mean?" questions for signs pictured in the manual. */
export function buildSignQuiz(signs: readonly SignMeta[], size: number, rng: Rng = defaultRng): QuizItem[] {
  const pool = signs.filter((s) => s.inManual)
  return shuffle(pool, rng)
    .slice(0, size)
    .map((sign) => {
      const candidates = pool.filter((o) => o.id !== sign.id && !confusable(o.id, sign.id) && o.meaning !== sign.meaning)
      const same = shuffle(candidates.filter((o) => o.category === sign.category), rng)
      const other = shuffle(candidates.filter((o) => o.category !== sign.category), rng)
      const wrong = [...same.slice(0, 2), ...other].slice(0, 3).map((o) => o.meaning)
      return {
        id: signQuizId(sign.id),
        prompt: sign.category === 'signal' ? 'What does this signal mean?' : 'What does this sign mean?',
        correct: sign.meaning,
        wrong,
        explanation: `This is the “${sign.name}” ${sign.category === 'signal' ? 'signal' : 'sign'}.`,
        source: { chapter: 4, page: sign.page, section: sign.category === 'signal' ? 'Traffic Signals' : 'Traffic Signs' },
        signId: sign.id,
      }
    })
}
