import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { Citation } from '../../components/Citation'
import { Confetti } from '../../components/Confetti'
import { ProgressRing } from '../../components/ProgressRing'
import { getQuestion } from '../../content/questions'
import { getTopic } from '../../content/topics'
import { RoadSign } from '../../content/signs/RoadSign'
import { formatClock } from '../../lib/examSession'
import type { ExamResult } from '../../lib/storage'
import ui from '../../styles/ui.module.css'
import styles from './ExamPage.module.css'

export function ExamResults({ result, onAgain }: { result: ExamResult; onAgain: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => headingRef.current?.focus(), [])

  const missed = result.answers.filter((a) => !a.correct)
  const missedByTopic = new Map<string, number>()
  for (const a of missed) {
    const q = getQuestion(a.qid)
    if (q) missedByTopic.set(q.topic, (missedByTopic.get(q.topic) ?? 0) + 1)
  }
  const weakest = [...missedByTopic].sort((a, b) => b[1] - a[1]).slice(0, 3)

  return (
    <div className={ui.stack}>
      {result.passed && <Confetti pieces={180} />}
      <section className={`${styles.resultHero} ${result.passed ? styles.heroPass : styles.heroFail}`} aria-labelledby="result-title">
        <ProgressRing value={result.score / result.total} size={132} stroke={12} color={result.passed ? 'var(--color-correct)' : 'var(--color-wrong)'} label={`${result.score} of ${result.total} correct`}>
          <span className={styles.ringScore}>
            {result.score}
            <small>/{result.total}</small>
          </span>
        </ProgressRing>
        <h1 id="result-title" ref={headingRef} tabIndex={-1} className={styles.resultTitle}>
          {result.passed ? (result.score === result.total ? 'Perfect score! 💯' : 'You passed! 🎉') : 'Not yet. You’ve got this 💪'}
        </h1>
        <p className={ui.muted}>
          {result.timedOut ? 'Time ran out. ' : `Finished in ${formatClock(result.durationSec)}. `}
          {result.passed ? `You needed 18. ` : `You needed 18: ${18 - result.score} more to pass. `}
        </p>
      </section>

      {weakest.length > 0 && (
        <section className={ui.card} aria-labelledby="focus-title">
          <h2 id="focus-title" className={styles.recentTitle}>
            Focus next on
          </h2>
          <ul className={styles.focusList}>
            {weakest.map(([topicId, n]) => {
              const t = getTopic(topicId as never)
              return (
                <li key={topicId}>
                  <Link to={`/practice/${topicId}`} viewTransition>
                    {t.emoji} {t.title}
                  </Link>
                  <span className={ui.muted}>{n} missed</span>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <div className={styles.actionsGrid}>
        <button type="button" className={ui.button} onClick={onAgain}>
          New exam
        </button>
        {missed.length > 0 && (
          <Link to="/review" className={`${ui.button} ${ui.yellow}`} viewTransition>
            Review missed
          </Link>
        )}
      </div>

      <section aria-labelledby="review-title">
        <h2 id="review-title" className={styles.recentTitle}>
          Answer review
        </h2>
        <ol className={styles.reviewList}>
          {[...result.answers.map((a, i) => ({ ...a, n: i + 1 }))]
            .sort((a, b) => Number(a.correct) - Number(b.correct))
            .map((a) => {
              const q = getQuestion(a.qid)
              if (!q) return null
              return (
                <li key={a.qid}>
                  <details className={`${styles.reviewItem} ${a.correct ? styles.reviewRight : styles.reviewWrong}`} open={!a.correct}>
                    <summary>
                      <span aria-hidden="true">{a.correct ? '✓' : '✗'}</span>
                      <span className="visually-hidden">{a.correct ? 'Correct:' : 'Incorrect:'}</span> {a.n}. {q.prompt}
                    </summary>
                    {q.signId && <RoadSign id={q.signId} size={80} />}
                    {!a.correct && (
                      <p className={styles.yourAnswer}>
                        Your answer: <strong>{a.chosen ?? 'No answer'}</strong>
                      </p>
                    )}
                    <p className={styles.rightAnswer}>
                      Correct: <strong>{q.correct}</strong>
                    </p>
                    <p>{q.explanation}</p>
                    <Citation source={q.source} />
                  </details>
                </li>
              )
            })}
        </ol>
      </section>
    </div>
  )
}
