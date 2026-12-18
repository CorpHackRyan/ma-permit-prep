import { describe, expect, it } from 'vitest'
import { emptyState, exportState, importState, loadState, normalizeState, saveState, STORAGE_KEY } from './storage'

function memoryStorage(initial?: string) {
  const data = new Map<string, string>(initial === undefined ? [] : [[STORAGE_KEY, initial]])
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    data,
  }
}

describe('storage', () => {
  it('returns an empty state when nothing is saved', () => {
    expect(loadState(memoryStorage())).toEqual(emptyState())
  })

  it('round-trips a saved state', () => {
    const s = memoryStorage()
    const state = emptyState()
    state.answers.push({ qid: 'lic-001', correct: true, at: 1, mode: 'practice' })
    state.settings.testDate = '2027-02-10'
    saveState(state, s)
    expect(loadState(s)).toEqual(state)
  })

  it('survives corrupt JSON', () => {
    expect(loadState(memoryStorage('{not json'))).toEqual(emptyState())
  })

  it('ignores unknown versions', () => {
    expect(loadState(memoryStorage(JSON.stringify({ version: 99, answers: [{ qid: 'x' }] })))).toEqual(emptyState())
  })

  it('drops malformed entries but keeps good ones', () => {
    const state = normalizeState({
      version: 1,
      answers: [{ qid: 'lic-001', correct: true, at: 5, mode: 'practice' }, { qid: 3 }, null],
      settings: { soundOn: false, testDate: 'next week', dailyGoal: 9999 },
      checklist: { 'us-passport': true, bad: 'yes' },
    })
    expect(state.answers).toHaveLength(1)
    expect(state.settings).toMatchObject({ soundOn: false, testDate: null, dailyGoal: 20 })
    expect(state.checklist).toEqual({ 'us-passport': true })
  })

  it('keeps saved questions and the lightning best, dropping junk', () => {
    const state = normalizeState({ version: 1, starred: ['lic-001', 'lic-001', 7], lightningBest: 12 })
    expect(state.starred).toEqual(['lic-001'])
    expect(state.lightningBest).toBe(12)
    expect(normalizeState({ version: 1, lightningBest: -3 }).lightningBest).toBe(0)
  })

  it('reports failure instead of throwing when storage is full', () => {
    const full = { setItem: () => { throw new Error('QuotaExceeded') } }
    expect(saveState(emptyState(), full)).toBe(false)
  })

  it('imports its own export and rejects junk', () => {
    const state = emptyState()
    state.settings.dailyGoal = 30
    expect(importState(exportState(state))).toEqual(state)
    expect(importState('hello')).toBeNull()
    expect(importState('{"version":2}')).toBeNull()
  })
})
