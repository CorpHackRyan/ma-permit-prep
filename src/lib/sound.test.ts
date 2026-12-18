import { describe, expect, it, vi } from 'vitest'
import { createSoundEngine, SOUNDS } from './sound'

function fakeContext() {
  const osc = { type: '', frequency: { value: 0 }, connect: vi.fn(), start: vi.fn(), stop: vi.fn() }
  osc.connect.mockReturnValue({ connect: vi.fn() })
  const gain = { gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() } }
  return {
    currentTime: 0,
    destination: {},
    state: 'running',
    resume: vi.fn(),
    createOscillator: vi.fn(() => osc),
    createGain: vi.fn(() => gain),
  }
}

describe('sound engine', () => {
  it('plays nothing (and creates no AudioContext) when muted', () => {
    const make = vi.fn(fakeContext)
    createSoundEngine(() => false, make as never).play('correct')
    expect(make).not.toHaveBeenCalled()
  })

  it('creates one context lazily and schedules every note', () => {
    const ctx = fakeContext()
    const make = vi.fn(() => ctx)
    const engine = createSoundEngine(() => true, make as never)
    engine.play('pass')
    engine.play('correct')
    expect(make).toHaveBeenCalledTimes(1)
    expect(ctx.createOscillator).toHaveBeenCalledTimes(SOUNDS.pass.length + SOUNDS.correct.length)
  })

  it('never throws if audio is unavailable', () => {
    expect(() => createSoundEngine(() => true, () => null).play('wrong')).not.toThrow()
  })
})
