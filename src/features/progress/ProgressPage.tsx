import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { useProgress } from '../../app/progressContext'
import { ProgressRing } from '../../components/ProgressRing'
import { QUESTION_BANK } from '../../content/questions'
import { TOPICS } from '../../content/topics'
import { dayKey } from '../../lib/dates'
import { BADGES, xpForLevel } from '../../lib/gamify'
import { pace, READY_SCORE, READY_STREAK, topicProgress } from '../../lib/progress'
import { exportState, importState } from '../../lib/storage'
import ui from '../../styles/ui.module.css'
import styles from './Progress.module.css'

export function ProgressPage() {
  const p = useProgress()
  const { state, stats, level, readiness, xp, streak, now, badgeIds } = p
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const paceInfo = state.settings.testDate ? pace(state.settings.testDate, now, QUESTION_BANK, stats) : null
  const earned = badgeIds
  const exams = [...state.exams].sort((a, b) => b.at - a.at)

  async function backup() {
    const text = exportState(state)
    const name = `permit-prep-backup-${dayKey(now)}.json`
    const file = new File([text], name, { type: 'application/json' })
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Permit Prep backup' })
        return
      }
    } catch {
      // Share sheet dismissed: fall back to download.
    }
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    URL.revokeObjectURL(url)
  }

  async function restore(file: File) {
    const next = importState(await file.text())
    if (!next) {
      setMessage('That file isn’t a Permit Prep backup.')
      return
    }
    p.replaceState(next)
    setMessage(`Restored ${next.answers.length} answers and ${next.exams.length} exams.`)
  }

  return (
    <div className={ui.stack}>
      <header>
        <h1 className={ui.pageTitle}>Your progress</h1>
        <p className={ui.lede}>Everything stays on this device. No account, no tracking.</p>
      </header>

      <section className={`${ui.card} ${styles.readiness}`} aria-labelledby="ready-title">
        <ProgressRing value={readiness.score / 100} size={112} stroke={12} color={readiness.ready ? 'var(--color-correct)' : 'var(--color-primary)'} label={`Readiness ${readiness.score} percent`}>
          <span className={styles.ringNum}>{readiness.score}%</span>
        </ProgressRing>
        <div>
          <h2 id="ready-title" className={styles.h2}>
            {readiness.label}
          </h2>
          <p className={styles.small}>
            Exam-ready means scoring {READY_SCORE}+ out of 25 on {READY_STREAK} mock exams in a row, and mastering most questions. Right now:{' '}
            <strong>
              {readiness.strongExamsInARow}/{READY_STREAK}
            </strong>{' '}
            strong exams in a row.
          </p>
        </div>
      </section>

      <section className={ui.card} aria-labelledby="level-title">
        <div className={styles.levelRow}>
          <span className={styles.levelBadge} aria-hidden="true">
            {level.level}
          </span>
          <div style={{ flex: 1 }}>
            <h2 id="level-title" className={styles.h2}>
              Level {level.level}: {level.name}
            </h2>
            <div className={ui.bar} aria-hidden="true">
              <div className={ui.barFill} style={{ width: `${(level.into / level.span) * 100}%`, background: 'var(--color-highlight)' }} />
            </div>
            <p className={styles.small}>
              {xp.toLocaleString()} XP {level.maxed ? '· max level!' : `· ${(xpForLevel(level.level + 1) - xp).toLocaleString()} to next level`}
            </p>
          </div>
        </div>
        <p className={styles.small}>
          🔥 {streak}-day streak · ✅ {state.answers.filter((a) => a.correct).length.toLocaleString()} right answers · 📝 {state.exams.length} mock exams
        </p>
      </section>

      <section className={ui.card} aria-labelledby="date-title">
        <h2 id="date-title" className={styles.h2}>
          Test date
        </h2>
        <label className={styles.field}>
          <span>My permit test is on</span>
          <input
            type="date"
            value={state.settings.testDate ?? ''}
            min={dayKey(now)}
            onChange={(e) => p.updateSettings({ testDate: e.target.value || null })}
          />
        </label>
        {paceInfo && !paceInfo.past && (
          <p className={styles.small}>
            {paceInfo.daysLeft === 0 ? 'Today’s the day. Good luck! 🍀' : `${paceInfo.daysLeft} days to go. `}
            {paceInfo.remaining > 0 && paceInfo.daysLeft > 0 && `Master about ${paceInfo.perDay} new questions a day to be ready 3 days early.`}
          </p>
        )}
        {paceInfo?.past && <p className={styles.small}>That date has passed. Update it if you rescheduled.</p>}
      </section>

      <section className={ui.card} aria-labelledby="mastery-title">
        <h2 id="mastery-title" className={styles.h2}>
          Topic mastery
        </h2>
        <p className={styles.small}>Mastered = answered right 2 times in a row (3 if you ever missed it).</p>
        <ul className={styles.mastery}>
          {TOPICS.map((t) => {
            const tp = topicProgress(QUESTION_BANK, stats, t.id)
            return (
              <li key={t.id}>
                <Link to={`/practice/${t.id}`} className={styles.masteryRow} viewTransition>
                  <span aria-hidden="true">{t.emoji}</span>
                  <span className={styles.masteryName}>{t.title}</span>
                  <span className={ui.bar} style={{ flex: 1 }} aria-hidden="true">
                    <span className={ui.barFill} style={{ display: 'block', width: `${tp.percent}%` }} />
                  </span>
                  <span className={styles.pct}>{tp.percent}%</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className={ui.card} aria-labelledby="badges-title">
        <h2 id="badges-title" className={styles.h2}>
          Badges{' '}
          <span className={styles.small}>
            {earned.size}/{BADGES.length}
          </span>
        </h2>
        <ul className={styles.badges}>
          {BADGES.map((b) => {
            const has = earned.has(b.id)
            return (
              <li key={b.id} className={has ? styles.badgeOn : styles.badgeOff}>
                <span className={styles.badgeEmoji} aria-hidden="true">
                  {has ? b.emoji : '🔒'}
                </span>
                <strong>{b.title}</strong>
                <span>{b.description}</span>
                <span className="visually-hidden">{has ? 'Earned' : 'Not earned yet'}</span>
              </li>
            )
          })}
        </ul>
      </section>

      {exams.length > 0 && (
        <section className={ui.card} aria-labelledby="history-title">
          <h2 id="history-title" className={styles.h2}>
            Mock exam history
          </h2>
          <ol className={styles.history} aria-label="Scores, newest first">
            {exams.slice(0, 20).map((e) => (
              <li key={e.id} title={`${e.score}/${e.total}`}>
                <span className={styles.histBar} style={{ height: `${(e.score / e.total) * 100}%`, background: e.passed ? 'var(--color-correct)' : 'var(--color-wrong)' }} />
                <span className="visually-hidden">
                  {new Date(e.at).toLocaleDateString()}: {e.score} of {e.total}, {e.passed ? 'pass' : 'fail'}
                </span>
              </li>
            ))}
          </ol>
          <p className={styles.small}>Newest on the left. The pass line is 18/25.</p>
        </section>
      )}

      <section className={ui.card} aria-labelledby="settings-title">
        <h2 id="settings-title" className={styles.h2}>
          Settings
        </h2>
        <label className={styles.field}>
          <span>Daily goal</span>
          <select value={state.settings.dailyGoal} onChange={(e) => p.updateSettings({ dailyGoal: Number(e.target.value) })}>
            {[10, 20, 30, 50].map((n) => (
              <option key={n} value={n}>
                {n} questions
              </option>
            ))}
          </select>
        </label>
        <label className={`${styles.field} ${styles.toggleField}`}>
          <span>Sound effects</span>
          <input type="checkbox" role="switch" checked={state.settings.soundOn} onChange={(e) => p.updateSettings({ soundOn: e.target.checked })} />
        </label>

        <h3 className={styles.h3}>Backup</h3>
        <p className={styles.small}>Progress lives only on this phone. Save a backup now and then, or to move to a new phone.</p>
        <div className={styles.buttons}>
          <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={backup}>
            Save backup
          </button>
          <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={() => fileRef.current?.click()}>
            Restore
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void restore(f)
              e.target.value = ''
            }}
          />
        </div>
        {message && (
          <p className={styles.small} role="status">
            {message}
          </p>
        )}

        <h3 className={styles.h3}>Start over</h3>
        {confirmReset ? (
          <div className={styles.buttons}>
            <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
            <button
              type="button"
              className={`${ui.button} ${ui.danger}`}
              onClick={() => {
                p.resetProgress()
                setConfirmReset(false)
                setMessage('Progress reset.')
              }}
            >
              Erase progress
            </button>
          </div>
        ) : (
          <button type="button" className={`${ui.button} ${ui.ghost}`} onClick={() => setConfirmReset(true)}>
            Reset all progress…
          </button>
        )}
      </section>
    </div>
  )
}
