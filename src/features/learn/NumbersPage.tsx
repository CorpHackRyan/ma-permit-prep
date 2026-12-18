import { useState } from 'react'
import { Link } from 'react-router'
import { QUESTION_BANK } from '../../content/questions'
import { TOPICS } from '../../content/topics'
import { isNumberQuestion } from '../../lib/pools'
import ui from '../../styles/ui.module.css'
import styles from './Numbers.module.css'

const NUMBER_QUESTIONS = QUESTION_BANK.filter(isNumberQuestion)

/** Self-test list of every number on the test: cover the answer, guess, tap to check. */
export function NumbersPage() {
  const [shown, setShown] = useState<ReadonlySet<string>>(new Set())
  const allShown = shown.size === NUMBER_QUESTIONS.length

  function toggle(id: string) {
    setShown((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className={ui.stack}>
      <Link to="/learn" className={styles.back} viewTransition>
        ‹ All topics
      </Link>
      <header className={styles.header}>
        <span className={styles.icon} aria-hidden="true">
          🔢
        </span>
        <div>
          <h1 className={ui.pageTitle}>Numbers to know</h1>
          <p className={ui.muted}>
            Speed limits, distances, fines, ages, hours. Say your answer out loud, then tap to check. {NUMBER_QUESTIONS.length} in all.
          </p>
        </div>
      </header>

      <div className={styles.toolbar}>
        <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={() => setShown(allShown ? new Set() : new Set(NUMBER_QUESTIONS.map((q) => q.id)))}>
          {allShown ? 'Hide all' : 'Show all'}
        </button>
        <Link to="/practice/numbers" className={ui.button} viewTransition>
          Drill these 🔢
        </Link>
      </div>

      {TOPICS.map((t) => {
        const qs = NUMBER_QUESTIONS.filter((q) => q.topic === t.id)
        if (!qs.length) return null
        return (
          <section key={t.id} className={ui.card} aria-labelledby={`num-${t.id}`}>
            <h2 id={`num-${t.id}`} className={styles.h2}>
              {t.emoji} {t.title}
            </h2>
            <ul className={styles.list}>
              {qs.map((q) => {
                const open = shown.has(q.id)
                return (
                  <li key={q.id}>
                    <button type="button" className={styles.row} aria-expanded={open} onClick={() => toggle(q.id)}>
                      <span className={styles.prompt}>{q.prompt}</span>
                      <span className={`${styles.answer} ${open ? styles.open : ''}`}>
                        {open ? (
                          <>
                            {q.correct} <span className={styles.page}>p. {q.source.page}</span>
                          </>
                        ) : (
                          'Tap to reveal'
                        )}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
