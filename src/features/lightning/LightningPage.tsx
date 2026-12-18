import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useProgress } from '../../app/progressContext'
import { Citation } from '../../components/Citation'
import { Confetti } from '../../components/Confetti'
import { Mascot } from '../../components/Mascot'
import { QUESTION_BANK } from '../../content/questions'
import { RoadSign } from '../../content/signs/RoadSign'
import type { Question } from '../../content/types'
import { shuffle } from '../../lib/rng'
import { haptic } from '../../lib/sound'
import ui from '../../styles/ui.module.css'
import styles from './Lightning.module.css'

export const ROUND_SECONDS = 60
/** Pause after each answer to take in right/wrong before moving on. The round clock is stopped meanwhile. */
export const REVIEW_SECONDS = 3

type Phase = 'intro' | 'play' | 'done'
interface Miss {
  q: Question
  chosen: string
}

export function LightningPage() {
  const { state, recordAnswer, recordLightning, play } = useProgress()
  const [phase, setPhase] = useState<Phase>('intro')
  const [deck, setDeck] = useState<Question[]>([])
  const [i, setI] = useState(0)
  const [score, setScore] = useState(0)
  const [misses, setMisses] = useState<Miss[]>([])
  const [left, setLeft] = useState(ROUND_SECONDS)
  const [flash, setFlash] = useState<'right' | 'wrong' | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [countdown, setCountdown] = useState(0)
  const [newBest, setNewBest] = useState(false)
  const endsAt = useRef(0)
  /** Round time left (ms) frozen while the answer is on screen; null while the clock runs. */
  const pausedMs = useRef<number | null>(null)
  const scoreRef = useRef(0)
  const nextRef = useRef<HTMLButtonElement>(null)

  const q = deck[i]
  const choices = useMemo(() => (q ? shuffle([q.correct, ...q.wrong]) : []), [q])

  useEffect(() => {
    if (phase !== 'play') return
    const t = setInterval(() => {
      if (pausedMs.current !== null) return
      const s = Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000))
      setLeft(s)
      if (s === 0) {
        clearInterval(t)
        const best = recordLightning(scoreRef.current)
        setNewBest(best)
        play(best ? 'pass' : 'levelUp')
        setPhase('done')
      }
    }, 250)
    return () => clearInterval(t)
  }, [phase, recordLightning, play])

  // Count down while the answer is shown, then move on.
  useEffect(() => {
    if (!picked) return
    nextRef.current?.focus({ preventScroll: true })
    nextRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
    const t = setInterval(() => setCountdown((c) => c - 1), 1000)
    return () => clearInterval(t)
  }, [picked])

  function advance() {
    if (pausedMs.current !== null) endsAt.current = Date.now() + pausedMs.current
    pausedMs.current = null
    setPicked(null)
    setFlash(null)
    setI((n) => n + 1)
  }

  const advanceRef = useRef(advance)
  useEffect(() => {
    advanceRef.current = advance
  })
  useEffect(() => {
    if (picked && countdown <= 0) advanceRef.current()
  }, [picked, countdown])

  function start() {
    // Skip diagram questions: they take too long to read at lightning speed. Signs are quick to see, so they stay.
    setDeck(shuffle(QUESTION_BANK.filter((x) => !x.diagramId)))
    setI(0)
    setScore(0)
    scoreRef.current = 0
    setMisses([])
    setLeft(ROUND_SECONDS)
    setNewBest(false)
    setPicked(null)
    setFlash(null)
    pausedMs.current = null
    endsAt.current = Date.now() + ROUND_SECONDS * 1000
    play('tap')
    setPhase('play')
  }

  function answer(choice: string) {
    if (picked || !q) return
    pausedMs.current = Math.max(0, endsAt.current - Date.now())
    const ok = choice === q.correct
    recordAnswer(q.id, ok, 'lightning')
    play(ok ? 'correct' : 'wrong')
    haptic(ok ? 'light' : 'error')
    if (ok) {
      scoreRef.current += 1
      setScore(scoreRef.current)
    } else setMisses((m) => [...m, { q, chosen: choice }])
    setFlash(ok ? 'right' : 'wrong')
    setPicked(choice)
    setCountdown(REVIEW_SECONDS)
  }

  if (phase === 'intro') {
    return (
      <div className={styles.intro}>
        <div className={styles.bolt} aria-hidden="true">
          ⚡
        </div>
        <Mascot mood="cool" size={170} />
        <h1>Lightning Round</h1>
        <p className={ui.lede}>60 seconds. As many as you can. After each answer you get {REVIEW_SECONDS} seconds to see why, and the clock stops while you read.</p>
        <p className={styles.best}>
          Your best: <strong>{state.lightningBest}</strong>
        </p>
        <button type="button" className={`${ui.button} ${ui.yellow} ${ui.block}`} onClick={start}>
          Start ⚡
        </button>
      </div>
    )
  }

  if (phase === 'done') {
    return (
      <div className={ui.stack}>
        {newBest && <Confetti />}
        <section className={styles.doneHero}>
          <Mascot mood={newBest ? 'cheer' : score >= 5 ? 'cool' : 'happy'} size={150} />
          <p className={styles.bigScore}>{score}</p>
          <h1 className={styles.doneTitle}>{newBest ? 'New personal best! 🏆' : 'Time!'}</h1>
          <p className={ui.muted}>
            {score} right in 60 seconds · best {Math.max(score, state.lightningBest)}
          </p>
        </section>
        <div className={styles.doneActions}>
          <button type="button" className={`${ui.button} ${ui.yellow}`} onClick={start}>
            Go again ⚡
          </button>
          <Link to="/practice" className={`${ui.button} ${ui.secondary}`} viewTransition>
            Done
          </Link>
        </div>
        {misses.length > 0 && (
          <section className={ui.card} aria-labelledby="misses-title">
            <h2 id="misses-title" className={styles.h2}>
              Learn from these
            </h2>
            <ul className={styles.misses}>
              {misses.map(({ q: mq, chosen }) => (
                <li key={mq.id}>
                  <p className={styles.missPrompt}>{mq.prompt}</p>
                  <p className={styles.missWrong}>
                    <span aria-hidden="true">✗ </span>
                    <span className="visually-hidden">You said: </span>
                    {chosen}
                  </p>
                  <p className={styles.missRight}>
                    <span aria-hidden="true">✓ </span>
                    <span className="visually-hidden">Answer: </span>
                    {mq.correct}
                  </p>
                  <p className={styles.missWhy}>{mq.explanation}</p>
                  <Citation source={mq.source} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    )
  }

  return (
    <div className={`${styles.play} ${flash ? styles[flash] : ''}`}>
      <div className={styles.hud}>
        <span className={`${styles.clock} ${left <= 10 ? styles.clockLow : ''}`} role="timer" aria-label={`${left} seconds left`}>
          ⚡ {left}s
        </span>
        <span className={styles.timeBar} aria-hidden="true">
          <span style={{ width: `${(left / ROUND_SECONDS) * 100}%` }} />
        </span>
        <span className={styles.score} aria-live="polite">
          {score}
        </span>
      </div>
      {q && (
        <>
          {q.signId && (
            <div className={styles.sign}>
              <RoadSign id={q.signId} size={96} concealName />
            </div>
          )}
          <h2 className={styles.prompt}>{q.prompt}</h2>
          <div className={styles.choices}>
            {choices.map((c) => (
              <button
                key={c}
                type="button"
                aria-disabled={picked !== null}
                className={`${styles.choice} ${
                  picked === null ? '' : c === q.correct ? styles.choiceRight : c === picked ? styles.choiceWrong : styles.choiceDim
                }`}
                onClick={() => answer(c)}
              >
                {picked !== null && c === q.correct && <span aria-hidden="true">✓ </span>}
                {picked !== null && c === picked && c !== q.correct && <span aria-hidden="true">✗ </span>}
                {c}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {picked !== null && (
              <div className={`${styles.reveal} ${picked === q.correct ? styles.revealRight : styles.revealWrong}`}>
                <p className={styles.verdict}>{picked === q.correct ? 'Correct! +1' : `Answer: ${q.correct}`}</p>
                <p className={styles.why}>{q.explanation}</p>
                <button ref={nextRef} type="button" className={styles.next} onClick={advance}>
                  <span className={styles.countRing} key={countdown} aria-hidden="true">
                    {Math.max(countdown, 1)}
                  </span>
                  Next <span className="visually-hidden">(continues automatically)</span>
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
