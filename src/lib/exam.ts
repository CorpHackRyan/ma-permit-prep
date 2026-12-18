import type { Question, Topic, TopicId } from '../content/types'
import { defaultRng, shuffle, type Rng } from './rng'

/** Real exam format, MA Driver's Manual Ch. 1 p. 16. */
export const EXAM_SIZE = 25
export const PASS_SCORE = 18
export const EXAM_SECONDS = 25 * 60

/**
 * Split `size` questions across topics in proportion to examWeight
 * (largest-remainder method), giving every topic at least one when possible
 * and never more than the topic has.
 */
export function allocateByWeight(topics: readonly Topic[], available: Record<string, number>, size: number): Record<string, number> {
  const usable = topics.filter((t) => (available[t.id] ?? 0) > 0)
  const counts: Record<string, number> = Object.fromEntries(usable.map((t) => [t.id, 0]))
  if (usable.length === 0) return counts

  let remaining = size
  if (usable.length <= size) {
    for (const t of usable) counts[t.id] = 1
    remaining -= usable.length
  }

  // Distribute the rest by weight, respecting availability.
  while (remaining > 0) {
    const open = usable.filter((t) => counts[t.id] < available[t.id])
    if (open.length === 0) break
    const totalWeight = open.reduce((sum, t) => sum + t.examWeight, 0)
    const shares = open.map((t) => ({ id: t.id, exact: (t.examWeight / totalWeight) * remaining }))
    let given = 0
    for (const s of shares) {
      const n = Math.min(Math.floor(s.exact), available[s.id] - counts[s.id])
      counts[s.id] += n
      given += n
    }
    if (given === 0) {
      // Hand out single questions by largest remainder.
      const best = shares.sort((a, b) => b.exact - Math.floor(b.exact) - (a.exact - Math.floor(a.exact)) || b.exact - a.exact)[0]
      counts[best.id] += 1
      given = 1
    }
    remaining -= given
  }
  return counts
}

/** Build a mock exam: EXAM_SIZE unique verified questions, weighted by topic, in random order. */
export function buildExam(bank: readonly Question[], topics: readonly Topic[], rng: Rng = defaultRng, size = EXAM_SIZE): Question[] {
  const byTopic = new Map<TopicId, Question[]>()
  for (const q of bank) {
    if (!q.verified) continue
    const list = byTopic.get(q.topic) ?? []
    list.push(q)
    byTopic.set(q.topic, list)
  }
  const available = Object.fromEntries([...byTopic].map(([id, qs]) => [id, qs.length]))
  const counts = allocateByWeight(topics, available, size)

  const picked: Question[] = []
  for (const [id, n] of Object.entries(counts)) {
    picked.push(...shuffle(byTopic.get(id as TopicId) ?? [], rng).slice(0, n))
  }
  return shuffle(picked, rng)
}

export interface Scored {
  score: number
  total: number
  passed: boolean
  percent: number
}

export function scoreExam(correctFlags: readonly boolean[], total = EXAM_SIZE): Scored {
  const score = correctFlags.filter(Boolean).length
  return { score, total, passed: score >= PASS_SCORE, percent: Math.round((score / total) * 100) }
}

/** Shuffled answer choices for display. */
export function choicesFor(q: Question, rng: Rng = defaultRng): string[] {
  return shuffle([q.correct, ...q.wrong], rng)
}
