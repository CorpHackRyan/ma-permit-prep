import { describe, expect, it } from 'vitest'
import { SIGNS } from '../content/signs/catalog'
import { buildSignQuiz, CONFUSABLE } from './signQuiz'
import { createRng } from './rng'

describe('buildSignQuiz', () => {
  const all = buildSignQuiz(SIGNS, 999, createRng(5))

  it('uses only signs pictured in the manual', () => {
    expect(all.length).toBe(SIGNS.filter((s) => s.inManual).length)
    expect(all.some((q) => q.signId === 'wrong-way')).toBe(false)
  })

  it('gives 3 distinct wrong meanings that differ from the answer', () => {
    for (const q of all) {
      expect(q.wrong).toHaveLength(3)
      expect(new Set([q.correct, ...q.wrong]).size).toBe(4)
    }
  })

  it('never offers a confusable sign’s meaning as a wrong answer', () => {
    const meaningOf = new Map(SIGNS.map((s) => [s.id, s.meaning]))
    for (const q of all) {
      const group = CONFUSABLE.find((g) => g.includes(q.signId!))
      if (!group) continue
      const banned = group.filter((id) => id !== q.signId).map((id) => meaningOf.get(id))
      for (const w of q.wrong) expect(banned).not.toContain(w)
    }
  })

  it('cites the sign’s page', () => {
    const stop = all.find((q) => q.signId === 'stop')!
    expect(stop.source.page).toBe(86)
  })
})
