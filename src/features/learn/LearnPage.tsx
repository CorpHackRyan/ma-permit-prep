import { Link } from 'react-router'
import { useProgress } from '../../app/progressContext'
import { QUESTION_BANK } from '../../content/questions'
import { TOPICS } from '../../content/topics'
import { topicProgress } from '../../lib/progress'
import ui from '../../styles/ui.module.css'
import styles from './Learn.module.css'

export function LearnPage() {
  const { stats } = useProgress()
  return (
    <div className={ui.stack}>
      <header>
        <h1 className={ui.pageTitle}>Learn</h1>
        <p className={ui.lede}>Short study notes for every topic, straight from the MA Driver’s Manual, with page numbers.</p>
      </header>
      <Link to="/learn/numbers" className={styles.feature} viewTransition>
        <span className={styles.featureIcon} aria-hidden="true">
          🔢
        </span>
        <span>
          <strong>Numbers to know</strong>
          <span className={styles.featureSub}>Every speed, distance, fine and age on one page. Self-test style.</span>
        </span>
        <span aria-hidden="true">›</span>
      </Link>
      <ul className={styles.grid} role="list">
        {TOPICS.map((t) => {
          const p = topicProgress(QUESTION_BANK, stats, t.id)
          return (
            <li key={t.id}>
              <Link to={`/learn/${t.id}`} className={styles.tile} viewTransition>
                <span className={styles.tileEmoji} aria-hidden="true">
                  {t.emoji}
                </span>
                <span className={styles.tileTitle}>{t.title}</span>
                <span className={styles.tileBlurb}>{t.blurb}</span>
                <span className={styles.tileMeta}>
                  Ch. {t.chapter} · {p.percent}% mastered
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
