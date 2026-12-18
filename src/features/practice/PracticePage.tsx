import { Link } from 'react-router'
import { useProgress } from '../../app/progressContext'
import { QUESTION_BANK } from '../../content/questions'
import { TOPICS } from '../../content/topics'
import { topicProgress } from '../../lib/progress'
import { reviewQueue } from '../../lib/scheduler'
import ui from '../../styles/ui.module.css'
import styles from './PracticePage.module.css'

export function PracticePage() {
  const { stats, state } = useProgress()
  const reviewCount = reviewQueue(QUESTION_BANK, stats).length

  return (
    <div className={ui.stack}>
      <header>
        <h1 className={ui.pageTitle}>Practice</h1>
        <p className={ui.lede}>10 questions at a time. Ones you miss come back until you know them.</p>
      </header>

      <div className={styles.quick}>
        <Link to="/practice/mixed" className={`${styles.quickCard} ${styles.mixed}`} viewTransition>
          <span className={styles.quickEmoji} aria-hidden="true">
            🎲
          </span>
          <span className={styles.quickTitle}>Quick 10</span>
          <span className={styles.quickSub}>Mixed topics, weakest first</span>
        </Link>
        <Link to="/review" className={`${styles.quickCard} ${styles.review}`} viewTransition>
          <span className={styles.quickEmoji} aria-hidden="true">
            🎯
          </span>
          <span className={styles.quickTitle}>Review missed</span>
          <span className={styles.quickSub}>{reviewCount === 0 ? 'All clear!' : `${reviewCount} to fix`}</span>
        </Link>
      </div>

      <ul className={styles.modes} role="list">
        <li>
          <Link to="/lightning" className={styles.mode} viewTransition>
            <span aria-hidden="true">⚡</span>
            <strong>Lightning</strong>
            <small>Best: {state.lightningBest}</small>
          </Link>
        </li>
        <li>
          <Link to="/practice/numbers" className={styles.mode} viewTransition>
            <span aria-hidden="true">🔢</span>
            <strong>Numbers</strong>
            <small>Limits, fines, ages</small>
          </Link>
        </li>
        <li>
          <Link to="/practice/saved" className={styles.mode} viewTransition>
            <span aria-hidden="true">⭐</span>
            <strong>Saved</strong>
            <small>{state.starred.length} saved</small>
          </Link>
        </li>
      </ul>

      <h2 className={styles.sectionTitle}>By topic</h2>
      <ul className={styles.topics} role="list">
        {TOPICS.map((t) => {
          const p = topicProgress(QUESTION_BANK, stats, t.id)
          return (
            <li key={t.id}>
              <Link to={`/practice/${t.id}`} className={styles.topic} viewTransition>
                <span className={styles.topicEmoji} aria-hidden="true">
                  {t.emoji}
                </span>
                <span className={styles.topicBody}>
                  <span className={styles.topicTitle}>{t.title}</span>
                  <span className={ui.bar} aria-hidden="true">
                    <span className={ui.barFill} style={{ width: `${p.percent}%`, display: 'block' }} />
                  </span>
                  <span className={styles.topicMeta}>
                    {p.mastered} of {p.total} mastered
                    {p.percent === 100 && ' ✓'}
                  </span>
                </span>
                <span className={styles.chevron} aria-hidden="true">
                  ›
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
