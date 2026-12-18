import { Link } from 'react-router'
import { useProgress } from '../../app/progressContext'
import { Mascot, type Mood } from '../../components/Mascot'
import { ProgressRing } from '../../components/ProgressRing'
import { QUESTION_BANK } from '../../content/questions'
import { RoadSign } from '../../content/signs/RoadSign'
import { dayKey, parseDayKey } from '../../lib/dates'
import { EXAM_SIZE, PASS_SCORE } from '../../lib/exam'
import { pace } from '../../lib/progress'
import { reviewQueue } from '../../lib/scheduler'
import ui from '../../styles/ui.module.css'
import styles from './HomePage.module.css'

function greeting(hour: number): string {
  if (hour < 5) return 'Up late? 🌙'
  if (hour < 12) return 'Good morning ☀️'
  if (hour < 17) return 'Good afternoon 👋'
  return 'Good evening 🌆'
}

export function HomePage() {
  const { state, stats, level, streak, today, readiness, updateSettings, now } = useProgress()
  const goal = state.settings.dailyGoal
  const goalMet = today >= goal
  const toReview = reviewQueue(QUESTION_BANK, stats).length
  const testDate = state.settings.testDate
  const paceInfo = testDate ? pace(testDate, now, QUESTION_BANK, stats) : null
  const fresh = state.answers.length === 0

  const next = fresh
    ? { to: '/practice/licensing', title: 'Start with Permits & JOL', sub: 'The rules every new driver gets tested on', emoji: '🪪' }
    : toReview >= 5
      ? { to: '/review', title: `Fix ${toReview} missed questions`, sub: 'Clear your Review list', emoji: '🎯' }
      : { to: '/practice/mixed', title: 'Quick 10', sub: 'Mixed questions, weakest first', emoji: '🎲' }

  const hour = new Date(now).getHours()
  const mood: Mood = goalMet ? 'cheer' : readiness.ready ? 'cool' : hour >= 22 || hour < 5 ? 'sleepy' : 'happy'

  return (
    <div className={ui.stack}>
      <header className={styles.greetRow}>
        <div>
          <h1 className={styles.greeting}>{greeting(hour)}</h1>
          <p className={ui.muted} style={{ margin: 0 }}>
            {fresh ? 'Let’s get you ready for your Massachusetts learner’s permit.' : goalMet ? 'Daily goal done. Nice work!' : `${goal - today} more questions to hit today’s goal.`}
          </p>
        </div>
        <Mascot mood={mood} size={96} className={styles.mascot} />
      </header>

      {/* Hero: readiness + countdown */}
      <section className={styles.hero} aria-labelledby="hero-title">
        <ProgressRing value={readiness.score / 100} size={104} stroke={11} color="var(--color-highlight)" label={`Exam readiness ${readiness.score} percent`}>
          <span className={styles.heroPct}>{readiness.score}%</span>
        </ProgressRing>
        <div className={styles.heroText}>
          <p className={styles.heroEyebrow}>Exam readiness</p>
          <h2 id="hero-title" className={styles.heroTitle}>
            {readiness.label}
          </h2>
          {paceInfo && !paceInfo.past ? (
            <p className={styles.heroSub}>
              <strong>{paceInfo.daysLeft}</strong> {paceInfo.daysLeft === 1 ? 'day' : 'days'} until{' '}
              {parseDayKey(testDate!).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </p>
          ) : (
            <label className={styles.dateLabel}>
              <span>When’s your test?</span>
              <input type="date" min={dayKey(now)} onChange={(e) => e.target.value && updateSettings({ testDate: e.target.value })} />
            </label>
          )}
        </div>
      </section>

      {/* Stats row */}
      <div className={styles.stats}>
        <Link to="/practice/mixed" className={styles.stat} viewTransition>
          <ProgressRing value={today / goal} size={52} stroke={7} color={goalMet ? 'var(--color-correct)' : 'var(--color-primary)'} label={`Daily goal: ${today} of ${goal}`}>
            <span className={styles.statRingText}>{goalMet ? '✓' : today}</span>
          </ProgressRing>
          <span className={styles.statLabel}>Today</span>
        </Link>
        <Link to="/progress" className={styles.stat} viewTransition>
          <span className={`${styles.statBig} ${streak > 0 ? styles.flame : ''}`} aria-hidden="true">
            🔥
          </span>
          <span className={styles.statValue}>{streak}</span>
          <span className={styles.statLabel}>day streak</span>
        </Link>
        <Link to="/progress" className={styles.stat} viewTransition>
          <span className={styles.statBig} aria-hidden="true">
            ⭐
          </span>
          <span className={styles.statValue}>Lv {level.level}</span>
          <span className={styles.statLabel}>{level.name}</span>
        </Link>
      </div>

      {/* Primary action */}
      <Link to={next.to} className={styles.next} viewTransition>
        <span className={styles.nextEmoji} aria-hidden="true">
          {next.emoji}
        </span>
        <span className={styles.nextText}>
          <span className={styles.nextEyebrow}>Up next</span>
          <strong>{next.title}</strong>
          <span>{next.sub}</span>
        </span>
        <span aria-hidden="true" className={styles.nextArrow}>
          →
        </span>
      </Link>

      <div className={styles.grid}>
        <Link to="/exam" className={styles.tile} viewTransition>
          <span className={styles.tileIcon} aria-hidden="true">
            ⏱️
          </span>
          <strong>Mock exam</strong>
          <span>
            {EXAM_SIZE} Q · {PASS_SCORE} to pass
          </span>
        </Link>
        <Link to="/lightning" className={`${styles.tile} ${styles.tileHot}`} viewTransition>
          <span className={styles.tileIcon} aria-hidden="true">
            ⚡
          </span>
          <strong>Lightning round</strong>
          <span>60 seconds · best {state.lightningBest}</span>
        </Link>
        <Link to="/learn/numbers" className={styles.tile} viewTransition>
          <span className={styles.tileIcon} aria-hidden="true">
            🔢
          </span>
          <strong>Numbers to know</strong>
          <span>Speeds, fines, ages</span>
        </Link>
        <Link to="/signs?tab=flashcards" className={styles.tile} viewTransition>
          <span className={styles.tileIcon} aria-hidden="true">
            <RoadSign id="yield" size={30} />
          </span>
          <strong>Sign flashcards</strong>
          <span>Flip and learn</span>
        </Link>
        <Link to="/learn" className={styles.tile} viewTransition>
          <span className={styles.tileIcon} aria-hidden="true">
            📖
          </span>
          <strong>Study notes</strong>
          <span>13 topics</span>
        </Link>
        <Link to="/ready" className={styles.tile} viewTransition>
          <span className={styles.tileIcon} aria-hidden="true">
            📋
          </span>
          <strong>Get ready</strong>
          <span>Documents to bring</span>
        </Link>
      </div>

      <p className={styles.footnote}>
        The real test: {EXAM_SIZE} questions, {PASS_SCORE} correct to pass, 25 minutes. 📖 MA Driver’s Manual, Ch. 1, p. 16. Questions here
        come from the manual (rev. 08/2026); they are not the RMV’s actual test questions.
      </p>
    </div>
  )
}
