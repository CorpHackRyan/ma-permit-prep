import { describe, expect, it } from 'vitest'
import type { Question } from '../content/types'
import { createRng } from './rng'
import { computeStats, isMastered, MASTERED_BOX, pickPracticeSet, reviewQueue } from './scheduler'
import type { AnswerEvent } from './storage'

const ev = (qid: string, correct: boolean, at: number): AnswerEvent => ({ qid, correct, at, mode: 'practice' })

const q = (id: string, topic: Question['topic'] = 'signs'): Question => ({
  id,
  topic,
  prompt: id,
  correct: 'a',
  wrong: ['b', 'c', 'd'],
  explanation: '',
  source: { chapter: 4, page: 84, section: 's' },
  verified: true,
})

describe('computeStats', () => {
  it('masters a question answered right the first time after one more correct', () => {
    const s = computeStats([ev('a', true, 1), ev('a', true, 2)]).get('a')!
    expect(s.box).toBe(MASTERED_BOX)
    expect(isMastered(s)).toBe(true)
  })

  it('after a miss, needs three right in a row to be mastered', () => {
    const log = [ev('a', true, 1), ev('a', false, 2), ev('a', true, 3), ev('a', true, 4), ev('a', true, 5)]
    expect(computeStats(log).get('a')!.box).toBe(MASTERED_BOX)
    expect(isMastered(computeStats(log.slice(0, 4)).get('a'))).toBe(false)
  })

  it('caps the box at 5', () => {
    const log = Array.from({ length: 10 }, (_, i) => ev('a', true, i))
    expect(computeStats(log).get('a')!.box).toBe(5)
  })
})

describe('reviewQueue', () => {
  it('holds missed questions until they are mastered, weakest first', () => {
    const bank = [q('a'), q('b'), q('c')]
    const log = [ev('a', false, 1), ev('b', false, 2), ev('b', true, 3), ev('c', true, 4)]
    expect(reviewQueue(bank, computeStats(log)).map((x) => x.id)).toEqual(['a', 'b'])

    const notYet = [...log, ev('b', true, 5)]
    expect(reviewQueue(bank, computeStats(notYet)).map((x) => x.id)).toEqual(['a', 'b'])
    const cleared = [...notYet, ev('b', true, 6)]
    expect(reviewQueue(bank, computeStats(cleared)).map((x) => x.id)).toEqual(['a'])
  })
})

describe('pickPracticeSet', () => {
  it('serves missed questions first, then unseen, mastered last', () => {
    const bank = [q('mastered'), q('unseen'), q('missed')]
    const log = [ev('mastered', true, 1), ev('mastered', true, 2), ev('missed', false, 3)]
    const set = pickPracticeSet(bank, computeStats(log), { size: 3, rng: createRng(1) })
    expect(set.map((x) => x.id)).toEqual(['missed', 'unseen', 'mastered'])
  })

  it('filters by topic and respects size', () => {
    const bank = [q('a', 'alcohol'), q('b', 'signs'), q('c', 'alcohol')]
    const set = pickPracticeSet(bank, new Map(), { topic: 'alcohol', size: 1, rng: createRng(2) })
    expect(set).toHaveLength(1)
    expect(set[0].topic).toBe('alcohol')
  })
})
