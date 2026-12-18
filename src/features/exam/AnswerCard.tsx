import { Citation } from '../../components/Citation'
import { getTopic } from '../../content/topics'
import { Diagram } from '../../content/diagrams/Diagram'
import { RoadSign } from '../../content/signs/RoadSign'
import type { ReviewRow } from './ExamResults'
import styles from './ExamResults.module.css'

/** One question in the post-exam review: what you picked, what's right, and why. */
export function AnswerCard({ row }: { row: ReviewRow }) {
  const { q, n, chosen, correct } = row
  const topic = getTopic(q.topic)
  return (
    <article className={`${styles.answerCard} ${correct ? styles.isRight : styles.isWrong}`} aria-label={`Question ${n}, ${correct ? 'correct' : 'missed'}`}>
      <header className={styles.cardHead}>
        <span className={styles.qBadge} aria-hidden="true">
          {correct ? '✓' : '✗'} {n}
        </span>
        <span className={styles.topic}>
          {topic.emoji} {topic.title}
        </span>
      </header>

      <div className={styles.questionRow}>
        {q.signId && <RoadSign id={q.signId} size={64} className={styles.thumb} />}
        <p className={styles.prompt}>{q.prompt}</p>
      </div>
      {q.diagramId && <Diagram id={q.diagramId} className={styles.diagram} />}

      <div className={styles.answers}>
        {!correct && (
          <div className={`${styles.answer} ${styles.answerWrong}`}>
            <span className={styles.answerLabel}>Your answer</span>
            <span className={styles.answerText}>
              <span aria-hidden="true" className={styles.answerIcon}>
                ✗
              </span>
              {chosen ?? <em>No answer</em>}
            </span>
          </div>
        )}
        <div className={`${styles.answer} ${styles.answerRight}`}>
          <span className={styles.answerLabel}>{correct ? 'Your answer' : 'Correct answer'}</span>
          <span className={styles.answerText}>
            <span aria-hidden="true" className={styles.answerIcon}>
              ✓
            </span>
            {q.correct}
          </span>
        </div>
      </div>

      <details className={styles.why} open={!correct}>
        <summary>Why?</summary>
        <p>{q.explanation}</p>
        <Citation source={q.source} />
      </details>
    </article>
  )
}
