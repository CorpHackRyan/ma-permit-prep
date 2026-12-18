import type { Question, TopicId } from '../content/types'

/**
 * Study notes are built from the verified question bank: every explanation is
 * a manual-cited fact. Grouping by manual section and sorting by page turns
 * them into a lesson that reads in the same order as the manual, without
 * writing (and maintaining) a second copy of the content.
 */
export interface LessonFact {
  text: string
  page: number
  qid: string
  signId?: string
  diagramId?: string
}

export interface LessonSection {
  title: string
  firstPage: number
  lastPage: number
  facts: LessonFact[]
}

export function buildLesson(bank: readonly Question[], topic: TopicId): LessonSection[] {
  const sections = new Map<string, LessonSection>()
  const seen = new Set<string>()

  const qs = bank.filter((q) => q.topic === topic).sort((a, b) => a.source.page - b.source.page || a.id.localeCompare(b.id))
  for (const q of qs) {
    const key = q.explanation.trim().toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    const title = q.source.section
    const s = sections.get(title) ?? { title, firstPage: q.source.page, lastPage: q.source.page, facts: [] }
    s.firstPage = Math.min(s.firstPage, q.source.page)
    s.lastPage = Math.max(s.lastPage, q.source.page)
    s.facts.push({ text: q.explanation, page: q.source.page, qid: q.id, signId: q.signId, diagramId: q.diagramId })
    sections.set(title, s)
  }
  return [...sections.values()].sort((a, b) => a.firstPage - b.firstPage)
}
