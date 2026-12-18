import { describe, expect, it } from 'vitest'
import { SIGNS } from '../content/signs/catalog'
import { buildSignQuiz, CONFUSABLE } from './signQuiz'
import { createRng } from './rng'

describe('buildSignQuiz', () => {
  const all = buildSignQuiz(SIGNS, 999, createRng(5))

  const signOf = (q: (typeof all)[number]) => (q.choiceKind === 'sign' ? q.correct : q.signId!)

  it('uses only signs pictured in the manual', () => {
    expect(all.length).toBe(SIGNS.filter((s) => s.inManual).length)
    expect(all.some((q) => signOf(q) === 'wrong-way' || q.wrong.includes('wrong-way'))).toBe(false)
  })

  it('mixes both formats; picture choices are real, drawable sign ids', () => {
    const pictures = all.filter((q) => q.choiceKind === 'sign')
    expect(pictures.length).toBeGreaterThan(20)
    expect(all.length - pictures.length).toBeGreaterThan(20)
    const ids = new Set(SIGNS.map((s) => s.id))
    for (const q of pictures) for (const c of [q.correct, ...q.wrong]) expect(ids.has(c)).toBe(true)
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
      const id = signOf(q)
      const group = CONFUSABLE.find((g) => g.includes(id))
      if (!group) continue
      const bannedIds = group.filter((x) => x !== id)
      const banned = q.choiceKind === 'sign' ? bannedIds : bannedIds.map((x) => meaningOf.get(x))
      for (const w of q.wrong) expect(banned).not.toContain(w)
    }
  })

  it('cites the sign’s page', () => {
    const stop = all.find((q) => signOf(q) === 'stop')!
    expect(stop.source.page).toBe(86)
  })
})
