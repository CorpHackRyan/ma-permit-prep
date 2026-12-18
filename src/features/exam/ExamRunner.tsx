import { useEffect, useRef, useState } from 'react'
import { getQuestion } from '../../content/questions'
import { Diagram } from '../../content/diagrams/Diagram'
import { RoadSign } from '../../content/signs/RoadSign'
import { formatClock, saveSession, secondsLeft, type ExamSession } from '../../lib/examSession'
import { haptic } from '../../lib/sound'
import ui from '../../styles/ui.module.css'
import styles from './ExamPage.module.css'

interface ExamRunnerProps {
  initial: ExamSession
  onFinish: (session: ExamSession) => void
  onQuit: () => void
}

export function ExamRunner({ initial, onFinish, onQuit }: ExamRunnerProps) {
  const [session, setSession] = useState(initial)
  const [index, setIndex] = useState(() => Math.max(0, initial.answers.indexOf(null)))
  const [left, setLeft] = useState(() => secondsLeft(initial, Date.now()))
  const [confirm, setConfirm] = useState<'submit' | 'quit' | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const sessionRef = useRef(session)
  useEffect(() => {
    sessionRef.current = session
  }, [session])

  // Tick once a second; grade automatically at 0:00.
  useEffect(() => {
    const t = setInterval(() => {
      const s = secondsLeft(sessionRef.current, Date.now())
      setLeft(s)
      if (s === 0) {
        clearInterval(t)
        onFinish(sessionRef.current)
      }
    }, 1000)
    return () => clearInterval(t)
  }, [onFinish])

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [index])

  const q = getQuestion(session.qids[index])!
  const choices = session.choices[index]
  const chosen = session.answers[index]
  const answeredCount = session.answers.filter((a) => a !== null).length
  const unanswered = session.qids.length - answeredCount
  const last = index === session.qids.length - 1

  function choose(choice: string) {
    const answers = [...session.answers]
    answers[index] = choice
    const next = { ...session, answers }
    setSession(next)
    saveSession(next)
    haptic()
  }

  function go(i: number) {
    setIndex(Math.max(0, Math.min(session.qids.length - 1, i)))
    setConfirm(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className={styles.runner}>
      <div className={styles.examBar}>
        <button type="button" className={`${ui.button} ${ui.ghost}`} onClick={() => setConfirm('quit')}>
          Quit
        </button>
        <span className={`${styles.timer} ${left <= 120 ? styles.timerLow : ''}`} role="timer" aria-label={`Time left ${formatClock(left)}`}>
          <span aria-hidden="true">⏱ </span>
          {formatClock(left)}
        </span>
        <span className={styles.answered}>
          {answeredCount}/{session.qids.length}
        </span>
      </div>
      {left === 120 && (
        <p className="visually-hidden" role="alert">
          Two minutes left.
        </p>
      )}

      <article className={styles.question} aria-labelledby="exam-q">
        <p className={ui.eyebrow}>
          Question {index + 1} of {session.qids.length}
        </p>
        {q.signId && (
          <div className={styles.visual}>
            <RoadSign id={q.signId} size={132} concealName />
          </div>
        )}
        {q.diagramId && (
          <div className={styles.visual}>
            <Diagram id={q.diagramId} reveal={false} />
          </div>
        )}
        <h2 id="exam-q" ref={headingRef} tabIndex={-1} className={styles.prompt}>
          {q.prompt}
        </h2>
        <ul className={styles.choices} role="radiogroup" aria-labelledby="exam-q">
          {choices.map((c, i) => (
            <li key={c}>
              <button type="button" role="radio" aria-checked={chosen === c} className={styles.choice} onClick={() => choose(c)}>
                <span className={styles.letter} aria-hidden="true">
                  {'ABCD'[i]}
                </span>
                <span>{c}</span>
              </button>
            </li>
          ))}
        </ul>
      </article>

      <div className={styles.navRow}>
        <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={() => go(index - 1)} disabled={index === 0}>
          ← Back
        </button>
        {last ? (
          <button type="button" className={`${ui.button} ${ui.yellow}`} onClick={() => (unanswered ? setConfirm('submit') : onFinish(session))}>
            Finish
          </button>
        ) : (
          <button type="button" className={ui.button} onClick={() => go(index + 1)}>
            Next →
          </button>
        )}
      </div>

      {confirm && (
        <div className={styles.confirm} role="alertdialog" aria-labelledby="confirm-title">
          <p id="confirm-title">
            {confirm === 'submit'
              ? `${unanswered} question${unanswered === 1 ? ' is' : 's are'} unanswered. Unanswered questions count as wrong.`
              : 'Quit this exam? It won’t be scored.'}
          </p>
          <div className={styles.navRow}>
            <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={() => setConfirm(null)} autoFocus>
              Keep going
            </button>
            <button type="button" className={`${ui.button} ${confirm === 'quit' ? ui.danger : ui.yellow}`} onClick={() => (confirm === 'quit' ? onQuit() : onFinish(session))}>
              {confirm === 'quit' ? 'Quit exam' : 'Finish anyway'}
            </button>
          </div>
        </div>
      )}

      <details className={styles.overview}>
        <summary>All questions</summary>
        <ol className={styles.dots}>
          {session.qids.map((id, i) => (
            <li key={id}>
              <button
                type="button"
                className={`${styles.dot} ${session.answers[i] !== null ? styles.dotDone : ''} ${i === index ? styles.dotCurrent : ''}`}
                onClick={() => go(i)}
                aria-label={`Question ${i + 1}${session.answers[i] !== null ? ', answered' : ''}`}
                aria-current={i === index ? 'step' : undefined}
              >
                {i + 1}
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className={`${ui.button} ${ui.yellow} ${ui.block}`} onClick={() => (unanswered ? setConfirm('submit') : onFinish(session))}>
          Finish exam
        </button>
      </details>
    </div>
  )
}
