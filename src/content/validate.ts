import type { Question, TopicId } from './types'

/** Printed page ranges of each manual chapter (rev. 08/2026). */
export const CHAPTER_PAGES: Record<number, [number, number]> = {
  1: [1, 32],
  2: [33, 54],
  3: [55, 76],
  4: [77, 118],
  5: [119, 140],
}

const ID_PREFIX: Record<TopicId, string> = {
  licensing: 'lic',
  safety: 'saf',
  defensive: 'def',
  violations: 'vio',
  alcohol: 'alc',
  'speed-signals': 'spd',
  signs: 'sgn',
  markings: 'mrk',
  'lanes-turns': 'lan',
  'right-of-way': 'row',
  sharing: 'shr',
  parking: 'prk',
  emergencies: 'emr',
}

export interface ValidationContext {
  topicIds: ReadonlySet<string>
  signIds: ReadonlySet<string>
  diagramIds: ReadonlySet<string>
}

/** Returns a list of human-readable problems. Empty list = content is valid. */
export function validateQuestions(questions: readonly Question[], ctx: ValidationContext): string[] {
  const errors: string[] = []
  const seen = new Set<string>()

  for (const q of questions) {
    const at = `[${q.id || '(no id)'}]`

    if (!/^[a-z]{3}-\d{3}$/.test(q.id)) errors.push(`${at} id must look like "abc-001"`)
    if (seen.has(q.id)) errors.push(`${at} duplicate id`)
    seen.add(q.id)

    if (!ctx.topicIds.has(q.topic)) errors.push(`${at} unknown topic "${q.topic}"`)
    else if (!q.id.startsWith(`${ID_PREFIX[q.topic]}-`)) errors.push(`${at} id prefix should be "${ID_PREFIX[q.topic]}"`)

    if (!q.prompt.trim()) errors.push(`${at} empty prompt`)
    if (!q.explanation.trim()) errors.push(`${at} empty explanation`)

    const choices = [q.correct, ...q.wrong].map((c) => c.trim())
    if (q.wrong.length !== 3) errors.push(`${at} needs exactly 3 wrong answers`)
    if (choices.some((c) => !c)) errors.push(`${at} empty answer choice`)
    if (new Set(choices.map((c) => c.toLowerCase())).size !== choices.length) errors.push(`${at} duplicate answer choices`)
    if (choices.some((c) => /\b(above|below)\b.*\b(all|none)\b|\b(all|none) of the (above|below)\b/i.test(c)))
      errors.push(`${at} "all/none of the above" breaks when choices are shuffled`)

    const range = CHAPTER_PAGES[q.source?.chapter]
    if (!range) errors.push(`${at} missing or invalid source chapter`)
    else if (!(q.source.page >= range[0] && q.source.page <= range[1]))
      errors.push(`${at} page ${q.source.page} is outside chapter ${q.source.chapter} (${range[0]}–${range[1]})`)
    if (!q.source?.section?.trim()) errors.push(`${at} missing source section`)

    if (q.signId && !ctx.signIds.has(q.signId)) errors.push(`${at} unknown signId "${q.signId}"`)
    if (q.diagramId && !ctx.diagramIds.has(q.diagramId)) errors.push(`${at} unknown diagramId "${q.diagramId}"`)
  }

  return errors
}
