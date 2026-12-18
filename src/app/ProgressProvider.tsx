import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { QUESTION_BANK } from '../content/questions'
import { TOPICS } from '../content/topics'
import { answeredToday, BADGES, earnedBadgeIds, levelFor, streak as streakFor, totalXp } from '../lib/gamify'
import { readiness as readinessFor } from '../lib/progress'
import { computeStats } from '../lib/scheduler'
import { createSoundEngine, type SoundEngine, type SoundName } from '../lib/sound'
import { emptyState, loadState, saveState, STORAGE_KEY, type AnswerMode, type AppState, type ExamResult, type Settings } from '../lib/storage'
import { ProgressContext, type Celebration, type ProgressValue } from './progressContext'

interface Snapshot {
  level: number
  streak: number
  badges: Set<string>
}

function snapshot(state: AppState, now: number): Snapshot {
  const stats = computeStats(state.answers)
  return {
    level: levelFor(totalXp(state, stats)).level,
    streak: streakFor(state, now),
    badges: new Set(earnedBadgeIds({ state, stats, bank: QUESTION_BANK, topics: TOPICS, nowMs: now })),
  }
}

let celebrationSeq = 0

export function ProgressProvider({ children, initialState }: { children: ReactNode; initialState?: AppState }) {
  const [state, setState] = useState<AppState>(() => initialState ?? loadState())
  const [celebrations, setCelebrations] = useState<Celebration[]>([])
  const [now, setNow] = useState(() => Date.now())
  const stateRef = useRef(state)
  const engineRef = useRef<SoundEngine | null>(null)

  useLayoutEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(t)
  }, [])

  const play = useCallback((name: SoundName) => {
    engineRef.current ??= createSoundEngine(() => stateRef.current.settings.soundOn)
    engineRef.current.play(name)
  }, [])

  // Persist every change.
  useEffect(() => {
    saveState(state)
  }, [state])

  // Keep multiple open tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setState(loadState())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  /** Apply a change, then detect level-ups, new badges, and streak milestones. */
  const commit = useCallback(
    (update: (prev: AppState) => AppState, opts: { celebrate?: boolean } = {}) => {
      const now = Date.now()
      const prev = stateRef.current
      let next = update(prev)
      const found: Celebration[] = []

      if (opts.celebrate) {
        const before = snapshot(prev, now)
        const after = snapshot(next, now)
        const newBadges = [...after.badges].filter((id) => !before.badges.has(id) && !prev.badges[id])
        if (newBadges.length) {
          next = { ...next, badges: { ...next.badges, ...Object.fromEntries(newBadges.map((id) => [id, now])) } }
          for (const id of newBadges) {
            const b = BADGES.find((x) => x.id === id)
            if (b) found.push({ id: `c${++celebrationSeq}`, kind: 'badge', emoji: b.emoji, title: `Badge: ${b.title}`, detail: b.description })
          }
        }
        if (after.level > before.level) {
          const lv = levelFor(totalXp(next, computeStats(next.answers)))
          found.push({ id: `c${++celebrationSeq}`, kind: 'levelUp', emoji: '🚀', title: `Level ${lv.level}!`, detail: `You’re now a ${lv.name}.` })
        }
        if (after.streak > before.streak && after.streak >= 2) {
          found.push({ id: `c${++celebrationSeq}`, kind: 'streak', emoji: '🔥', title: `${after.streak}-day streak!`, detail: 'Keep it going tomorrow.' })
        }
      }

      stateRef.current = next
      setState(next)
      setNow(now)
      if (found.length) {
        setCelebrations((c) => [...c, ...found])
        const top = found.find((f) => f.kind === 'levelUp') ?? found.find((f) => f.kind === 'badge') ?? found[0]
        setTimeout(() => play(top.kind === 'levelUp' ? 'levelUp' : top.kind === 'badge' ? 'badge' : 'streak'), 350)
      }
    },
    [play],
  )

  const recordAnswer = useCallback(
    (qid: string, correct: boolean, mode: AnswerMode) =>
      commit((s) => ({ ...s, answers: [...s.answers, { qid, correct, at: Date.now(), mode }] }), { celebrate: true }),
    [commit],
  )

  const recordExam = useCallback(
    (result: ExamResult) =>
      commit(
        (s) => ({
          ...s,
          exams: [...s.exams, result],
          answers: [
            ...s.answers,
            ...result.answers.filter((a) => a.chosen !== null).map((a) => ({ qid: a.qid, correct: a.correct, at: result.at, mode: 'exam' as const })),
          ],
        }),
        { celebrate: true },
      ),
    [commit],
  )

  const updateSettings = useCallback((patch: Partial<Settings>) => commit((s) => ({ ...s, settings: { ...s.settings, ...patch } })), [commit])
  const toggleChecklist = useCallback(
    (docId: string) => commit((s) => ({ ...s, checklist: { ...s.checklist, [docId]: !s.checklist[docId] } })),
    [commit],
  )
  const toggleStar = useCallback(
    (qid: string) =>
      commit((s) => ({ ...s, starred: s.starred.includes(qid) ? s.starred.filter((x) => x !== qid) : [...s.starred, qid] })),
    [commit],
  )
  const recordLightning = useCallback(
    (score: number) => {
      const best = score > stateRef.current.lightningBest
      if (best) commit((s) => ({ ...s, lightningBest: score }), { celebrate: true })
      return best
    },
    [commit],
  )
  const replaceState = useCallback((next: AppState) => commit(() => next), [commit])
  const resetProgress = useCallback(() => commit((s) => ({ ...emptyState(), settings: s.settings, checklist: s.checklist })), [commit])
  const dismissCelebration = useCallback((id: string) => setCelebrations((c) => c.filter((x) => x.id !== id)), [])

  const value = useMemo<ProgressValue>(() => {
    const stats = computeStats(state.answers)
    const xp = totalXp(state, stats)
    return {
      state,
      stats,
      xp,
      level: levelFor(xp),
      streak: streakFor(state, now),
      today: answeredToday(state, now),
      readiness: readinessFor(QUESTION_BANK, TOPICS, stats, state.exams),
      now,
      badgeIds: new Set([...Object.keys(state.badges), ...earnedBadgeIds({ state, stats, bank: QUESTION_BANK, topics: TOPICS, nowMs: now })]),
      recordAnswer,
      recordExam,
      updateSettings,
      toggleChecklist,
      toggleStar,
      recordLightning,
      replaceState,
      resetProgress,
      play,
      celebrations,
      dismissCelebration,
    }
  }, [state, now, celebrations, recordAnswer, recordExam, updateSettings, toggleChecklist, toggleStar, recordLightning, replaceState, resetProgress, play, dismissCelebration])

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}
