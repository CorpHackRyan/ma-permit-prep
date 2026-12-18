import { useEffect } from 'react'
import { useProgress } from '../app/progressContext'
import { Confetti } from './Confetti'
import styles from './Celebrations.module.css'

/** Toasts for level-ups, new badges, and streaks. One at a time, newest last. */
export function Celebrations() {
  const { celebrations, dismissCelebration } = useProgress()
  const current = celebrations[0]

  useEffect(() => {
    if (!current) return
    const t = setTimeout(() => dismissCelebration(current.id), 3800)
    return () => clearTimeout(t)
  }, [current, dismissCelebration])

  return (
    <div className={styles.region} role="status" aria-live="polite">
      {current && (
        <>
          {current.kind !== 'streak' && <Confetti key={current.id} pieces={current.kind === 'levelUp' ? 160 : 90} />}
          <button key={current.id} type="button" className={styles.toast} onClick={() => dismissCelebration(current.id)}>
            <span className={styles.emoji} aria-hidden="true">
              {current.emoji}
            </span>
            <span>
              <strong className={styles.title}>{current.title}</strong>
              <span className={styles.detail}>{current.detail}</span>
            </span>
            <span className="visually-hidden">Dismiss</span>
          </button>
        </>
      )}
    </div>
  )
}
