import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Confetti } from '../../components/Confetti'
import { Mascot, type Mood } from '../../components/Mascot'
import { ProgressRing } from '../../components/ProgressRing'
import { getQuestion } from '../../content/questions'
import { getTopic } from '../../content/topics'
import type { Question, TopicId } from '../../content/types'
import { PASS_SCORE } from '../../lib/exam'
import { formatClock } from '../../lib/examSession'
import type { ExamResult } from '../../lib/storage'
import ui from '../../styles/ui.module.css'
import { QuizSession } from '../quiz/QuizSession'
import { AnswerCard } from './AnswerCard'
import styles from './ExamResults.module.css'

type Filter = 'missed' | 'correct' | 'all'

export interface ReviewRow {
  n: number
  q: Question
  chosen: string | null
  correct: boolean
}

function moodFor(r: ExamResult): Mood {
  if (r.score === r.total) return 'cheer'
  if (r.passed) return 'cool'
  if (r.score >= PASS_SCORE - 3) return 'think'
  return 'oops'
}

function headline(r: ExamResult): string {
  if (r.score === r.total) return 'Perfect score!'
  if (r.passed) return 'You passed!'
  if (r.score >= PASS_SCORE - 3) return 'So close!'
  return 'Not yet. You’ve got this.'
}

export function ExamResults({ result, onAgain }: { result: ExamResult; onAgain: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [retrying, setRetrying] = useState(false)

  const rows = useMemo<ReviewRow[]>(
    () =>
      result.answers.flatMap((a, i) => {
        const q = getQuestion(a.qid)
        return q ? [{ n: i + 1, q, chosen: a.chosen, correct: a.correct }] : []
      }),
    [result],
  )
  const missed = rows.filter((r) => !r.correct)
  const [filter, setFilter] = useState<Filter>(missed.length ? 'missed' : 'all')

  useEffect(() => {
    if (!retrying) headingRef.current?.focus()
  }, [retrying])

  // Topic breakdown, weakest first.
  const byTopic = useMemo(() => {
    const m = new Map<TopicId, { right: number; total: number }>()
    for (const r of rows) {
      const t = m.get(r.q.topic) ?? { right: 0, total: 0 }
      t.total += 1
      if (r.correct) t.right += 1
      m.set(r.q.topic, t)
    }
    return [...m].sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total || b[1].total - a[1].total)
  }, [rows])

  if (retrying) {
    return (
      <QuizSession
        items={missed.map((r) => r.q)}
        mode="review"
        title="🔁 Retry missed"
        onExit={() => setRetrying(false)}
        actions={
          <button type="button" className={`${ui.button} ${ui.block}`} onClick={() => setRetrying(false)}>
            Back to results
          </button>
        }
      />
    )
  }

  const shown = filter === 'missed' ? missed : filter === 'correct' ? rows.filter((r) => r.correct) : rows

  return (
    <div className={styles.page}>
      {result.passed && <Confetti pieces={180} />}

      <section className={`${styles.hero} ${result.passed ? styles.heroPass : ''}`} aria-labelledby="result-title">
        <div className={styles.heroArt}>
          <Mascot mood={moodFor(result)} size={150} />
          <ProgressRing
            value={result.score / result.total}
            size={96}
            stroke={10}
            color={result.passed ? 'var(--color-correct)' : 'var(--color-wrong)'}
            label={`${result.score} of ${result.total} correct`}
          >
            <span className={styles.ringScore}>
              {result.score}
              <small>/{result.total}</small>
            </span>
          </ProgressRing>
        </div>
        <h1 id="result-title" ref={headingRef} tabIndex={-1} className={styles.title}>
          {headline(result)}
        </h1>
        <p className={styles.sub}>
          {result.timedOut ? 'Time ran out.' : `Finished in ${formatClock(result.durationSec)}.`}{' '}
          {result.passed ? `${PASS_SCORE} needed to pass.` : `${PASS_SCORE - result.score} more correct and you’d pass.`}
        </p>
      </section>

      <div className={styles.actions}>
        {missed.length > 0 && (
          <button type="button" className={`${ui.button} ${ui.yellow}`} onClick={() => setRetrying(true)}>
            🔁 Retry the {missed.length} I missed
          </button>
        )}
        <button type="button" className={`${ui.button} ${missed.length ? ui.secondary : ''}`} onClick={onAgain}>
          New exam
        </button>
      </div>

      <section className={styles.card} aria-labelledby="breakdown-title">
        <h2 id="breakdown-title" className={styles.h2}>
          By topic
        </h2>
        <ul className={styles.breakdown}>
          {byTopic.map(([id, t]) => {
            const topic = getTopic(id)
            const pct = t.right / t.total
            return (
              <li key={id}>
                <span className={styles.bdTopic}>
                  <span aria-hidden="true">{topic.emoji}</span> {topic.title}
                </span>
                <span className={styles.bdBar} aria-hidden="true">
                  <span style={{ width: `${pct * 100}%`, background: pct === 1 ? 'var(--color-correct)' : pct >= 0.7 ? 'var(--color-primary)' : 'var(--color-wrong)' }} />
                </span>
                <span className={styles.bdScore}>
                  {t.right}/{t.total}
                </span>
                {t.right < t.total ? (
                  <Link to={`/practice/${id}`} className={styles.bdLink} viewTransition aria-label={`Practice ${topic.title}`}>
                    Practice
                  </Link>
                ) : (
                  <span className={styles.bdDone} aria-label="All correct">
                    ✓
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="review-title" className={styles.review}>
        <h2 id="review-title" className={styles.h2}>
          Answer review
        </h2>
        <div className={styles.filters} role="group" aria-label="Show">
          {(
            [
              ['missed', `Missed · ${missed.length}`],
              ['correct', `Correct · ${rows.length - missed.length}`],
              ['all', `All · ${rows.length}`],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={filter === id} className={styles.filter} onClick={() => setFilter(id)}>
              {label}
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <p className={styles.empty}>{filter === 'missed' ? 'Nothing missed. Wow! 🏆' : 'None here yet.'}</p>
        ) : (
          <ol className={styles.list}>
            {shown.map((r) => (
              <li key={r.q.id}>
                <AnswerCard row={r} />
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}
