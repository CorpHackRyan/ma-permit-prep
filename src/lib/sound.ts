/**
 * Tiny synthesized sound effects (Web Audio API): no audio files to load or license.
 * The AudioContext is created lazily on the first play, which always follows a tap,
 * so iOS Safari allows it.
 */

export type SoundName = 'tap' | 'correct' | 'wrong' | 'streak' | 'levelUp' | 'pass' | 'fail' | 'badge'

interface Note {
  freq: number
  start: number
  dur: number
  type?: OscillatorType
  gain?: number
}

const C5 = 523.25
const E5 = 659.25
const G5 = 783.99
const C6 = 1046.5

export const SOUNDS: Record<SoundName, Note[]> = {
  tap: [{ freq: 880, start: 0, dur: 0.03, type: 'triangle', gain: 0.08 }],
  correct: [
    { freq: E5, start: 0, dur: 0.09, type: 'triangle' },
    { freq: C6, start: 0.08, dur: 0.16, type: 'triangle' },
  ],
  wrong: [
    { freq: 220, start: 0, dur: 0.12, type: 'sine', gain: 0.18 },
    { freq: 174, start: 0.1, dur: 0.18, type: 'sine', gain: 0.15 },
  ],
  streak: [
    { freq: C5, start: 0, dur: 0.08, type: 'square', gain: 0.06 },
    { freq: E5, start: 0.07, dur: 0.08, type: 'square', gain: 0.06 },
    { freq: G5, start: 0.14, dur: 0.08, type: 'square', gain: 0.06 },
    { freq: C6, start: 0.21, dur: 0.2, type: 'square', gain: 0.06 },
  ],
  levelUp: [
    { freq: G5, start: 0, dur: 0.1, type: 'triangle' },
    { freq: C6, start: 0.1, dur: 0.1, type: 'triangle' },
    { freq: E5 * 2, start: 0.2, dur: 0.1, type: 'triangle' },
    { freq: G5 * 2, start: 0.3, dur: 0.35, type: 'triangle' },
  ],
  pass: [
    { freq: C5, start: 0, dur: 0.12, type: 'triangle' },
    { freq: E5, start: 0.12, dur: 0.12, type: 'triangle' },
    { freq: G5, start: 0.24, dur: 0.12, type: 'triangle' },
    { freq: C6, start: 0.36, dur: 0.45, type: 'triangle' },
    { freq: G5, start: 0.36, dur: 0.45, type: 'sine', gain: 0.08 },
  ],
  fail: [
    { freq: G5 / 2, start: 0, dur: 0.18, type: 'sine', gain: 0.15 },
    { freq: E5 / 2, start: 0.18, dur: 0.3, type: 'sine', gain: 0.12 },
  ],
  badge: [
    { freq: E5, start: 0, dur: 0.08, type: 'sine' },
    { freq: G5, start: 0.08, dur: 0.08, type: 'sine' },
    { freq: C6, start: 0.16, dur: 0.25, type: 'sine' },
  ],
}

type AudioContextLike = Pick<AudioContext, 'currentTime' | 'destination' | 'createOscillator' | 'createGain' | 'state' | 'resume'>

export interface SoundEngine {
  play: (name: SoundName) => void
}

export function createSoundEngine(
  isEnabled: () => boolean,
  makeContext: () => AudioContextLike | null = () => {
    const Ctor = globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    return Ctor ? new Ctor() : null
  },
): SoundEngine {
  let ctx: AudioContextLike | null = null

  return {
    play(name) {
      if (!isEnabled()) return
      try {
        ctx ??= makeContext()
        if (!ctx) return
        if (ctx.state === 'suspended') void ctx.resume()
        const t0 = ctx.currentTime + 0.01
        for (const n of SOUNDS[name]) {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = n.type ?? 'sine'
          osc.frequency.value = n.freq
          const peak = n.gain ?? 0.12
          gain.gain.setValueAtTime(0.0001, t0 + n.start)
          gain.gain.exponentialRampToValueAtTime(peak, t0 + n.start + 0.012)
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.start + n.dur)
          osc.connect(gain).connect(ctx.destination)
          osc.start(t0 + n.start)
          osc.stop(t0 + n.start + n.dur + 0.02)
        }
      } catch {
        // Audio is a nice-to-have; never break the app over it.
      }
    },
  }
}

/** Light haptic tap where supported (Android vibrate; iOS 18+ switch-input trick). */
export function haptic(kind: 'light' | 'error' = 'light'): void {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator && typeof navigator.vibrate === 'function') {
      navigator.vibrate(kind === 'error' ? [20, 40, 20] : 12)
      return
    }
    // iOS Safari: toggling a native switch input triggers the system haptic.
    if (typeof document === 'undefined') return
    const label = document.createElement('label')
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.setAttribute('switch', '')
    label.style.cssText = 'position:fixed;opacity:0;pointer-events:none;width:0;height:0;overflow:hidden'
    label.appendChild(input)
    document.body.appendChild(label)
    label.click()
    label.remove()
  } catch {
    // ignore
  }
}
