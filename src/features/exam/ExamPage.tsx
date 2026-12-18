import { useCallback, useState } from 'react'
import { useProgress } from '../../app/progressContext'
import { getQuestion, QUESTION_BANK } from '../../content/questions'
import { TOPICS } from '../../content/topics'
import { EXAM_SIZE, PASS_SCORE } from '../../lib/exam'
import { finishExam, loadSession, saveSession, startExam, type ExamSession } from '../../lib/examSession'
import type { ExamResult } from '../../lib/storage'
import ui from '../../styles/ui.module.css'
import { ExamResults } from './ExamResults'
import { ExamRunner } from './ExamRunner'
import styles from './ExamPage.module.css'

type Phase = { name: 'intro' } | { name: 'running'; session: ExamSession } | { name: 'results'; result: ExamResult }

export function ExamPage() {
  const { recordExam, state, play } = useProgress()
  const [phase, setPhase] = useState<Phase>(() => {
    const saved = loadSession(getQuestion)
    return saved ? { name: 'running', session: saved } : { name: 'intro' }
  })

  const finish = useCallback(
    (session: ExamSession) => {
      const result = finishExam(session, getQuestion, Date.now())
      saveSession(null)
      recordExam(result)
      play(result.passed ? 'pass' : 'fail')
      setPhase({ name: 'results', result })
      window.scrollTo({ top: 0 })
    },
    [recordExam, play],
  )

  if (phase.name === 'running') {
    return (
      <ExamRunner
        initial={phase.session}
        onFinish={finish}
        onQuit={() => {
          saveSession(null)
          setPhase({ name: 'intro' })
        }}
      />
    )
  }

  if (phase.name === 'results') {
    return <ExamResults result={phase.result} onAgain={() => setPhase({ name: 'intro' })} />
  }

  const recent = [...state.exams].sort((a, b) => b.at - a.at).slice(0, 5)
  return (
    <div className={ui.stack}>
      <header>
        <h1 className={ui.pageTitle}>Mock exam</h1>
        <p className={ui.lede}>Just like the real RMV test. No hints until you finish.</p>
      </header>

      <div className={styles.facts}>
        <div>
          <strong>{EXAM_SIZE}</strong>
          <span>questions</span>
        </div>
        <div>
          <strong>{PASS_SCORE}</strong>
          <span>to pass</span>
        </div>
        <div>
          <strong>25</strong>
          <span>minutes</span>
        </div>
      </div>
      <p className={`${ui.muted} ${styles.source}`}>📖 Format from the MA Driver’s Manual, Ch. 1, p. 16.</p>

      <button
        type="button"
        className={`${ui.button} ${ui.block}`}
        onClick={() => {
          const session = startExam(QUESTION_BANK, TOPICS, Date.now())
          saveSession(session)
          play('tap')
          setPhase({ name: 'running', session })
        }}
      >
        Start exam
      </button>

      {recent.length > 0 && (
        <section className={ui.card} aria-labelledby="recent-exams">
          <h2 id="recent-exams" className={styles.recentTitle}>
            Recent exams
          </h2>
          <ul className={styles.recent}>
            {recent.map((e) => (
              <li key={e.id}>
                <span>{new Date(e.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                <span className={ui.bar} style={{ flex: 1 }} aria-hidden="true">
                  <span
                    className={ui.barFill}
                    style={{ display: 'block', width: `${(e.score / e.total) * 100}%`, background: e.passed ? 'var(--color-correct)' : 'var(--color-wrong)' }}
                  />
                </span>
                <strong>
                  {e.score}/{e.total}
                </strong>
                <span className={e.passed ? styles.pass : styles.fail}>{e.passed ? 'Pass' : 'Fail'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

