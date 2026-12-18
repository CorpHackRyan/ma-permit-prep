import { describe, expect, it } from 'vitest'
import { QUESTION_BANK } from '../content/questions'
import { isNumberQuestion, poolFor } from './pools'

describe('practice pools', () => {
  it('numbers drill has plenty of number-answer questions', () => {
    const pool = poolFor('numbers', QUESTION_BANK, [])
    expect(pool.length).toBeGreaterThan(50)
    expect(pool.every(isNumberQuestion)).toBe(true)
  })

  it('saved holds only starred questions', () => {
    expect(poolFor('saved', QUESTION_BANK, ['lic-001', 'nope-1']).map((q) => q.id)).toEqual(['lic-001'])
    expect(poolFor('saved', QUESTION_BANK, [])).toEqual([])
  })
})
