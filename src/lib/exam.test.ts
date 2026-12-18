import { describe, expect, it } from 'vitest'
import { QUESTION_BANK } from '../content/questions'
import { TOPICS } from '../content/topics'
import { allocateByWeight, buildExam, choicesFor, EXAM_SIZE, PASS_SCORE, scoreExam } from './exam'
import { createRng } from './rng'

describe('buildExam', () => {
  it('returns 25 unique, verified questions', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const exam = buildExam(QUESTION_BANK, TOPICS, createRng(seed))
      expect(exam).toHaveLength(EXAM_SIZE)
      expect(new Set(exam.map((q) => q.id)).size).toBe(EXAM_SIZE)
      expect(exam.every((q) => q.verified)).toBe(true)
    }
  })

  it('covers every topic and leans toward the heavily tested ones', () => {
    const exam = buildExam(QUESTION_BANK, TOPICS, createRng(7))
    const topicsInExam = new Set(exam.map((q) => q.topic))
    expect(topicsInExam.size).toBe(TOPICS.length)
    const count = (id: string) => exam.filter((q) => q.topic === id).length
    expect(count('alcohol')).toBeGreaterThanOrEqual(count('parking'))
    expect(count('signs')).toBeGreaterThan(count('parking'))
  })

  it('is reproducible with the same seed', () => {
    const a = buildExam(QUESTION_BANK, TOPICS, createRng(42)).map((q) => q.id)
    const b = buildExam(QUESTION_BANK, TOPICS, createRng(42)).map((q) => q.id)
    expect(a).toEqual(b)
  })
})

describe('allocateByWeight', () => {
  const topics = TOPICS.slice(0, 3)

  it('never exceeds what a topic has', () => {
    const counts = allocateByWeight(topics, { [topics[0].id]: 2, [topics[1].id]: 50, [topics[2].id]: 50 }, 25)
    expect(counts[topics[0].id]).toBeLessThanOrEqual(2)
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(25)
  })

  it('stops when the bank is too small', () => {
    const counts = allocateByWeight(topics, { [topics[0].id]: 1, [topics[1].id]: 1, [topics[2].id]: 1 }, 25)
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(3)
  })
})

describe('scoreExam', () => {
  const flags = (n: number) => Array.from({ length: EXAM_SIZE }, (_, i) => i < n)

  it('passes at exactly 18', () => {
    expect(scoreExam(flags(PASS_SCORE))).toMatchObject({ score: 18, passed: true, percent: 72 })
  })

  it('fails at 17', () => {
    expect(scoreExam(flags(17)).passed).toBe(false)
  })
})

describe('choicesFor', () => {
  it('contains the correct answer and all three wrong ones', () => {
    const q = QUESTION_BANK[0]
    const choices = choicesFor(q, createRng(3))
    expect(choices).toHaveLength(4)
    expect(new Set(choices)).toEqual(new Set([q.correct, ...q.wrong]))
  })
})
