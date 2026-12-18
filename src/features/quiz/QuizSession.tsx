import { useState, type ReactNode } from 'react'
import { useProgress } from '../../app/progressContext'
import { Confetti } from '../../components/Confetti'
import { Mascot } from '../../components/Mascot'
import { RoadProgress } from '../../components/RoadProgress'
import { haptic } from '../../lib/sound'
import type { AnswerMode } from '../../lib/storage'
import ui from '../../styles/ui.module.css'
import { QuestionCard } from './QuestionCard'
import type { QuizItem } from '../../content/types'
import styles from './QuizSession.module.css'

interface QuizSessionProps {
  items: readonly QuizItem[]
  mode: AnswerMode
  /** Rendered on the summary screen. */
  actions: ReactNode
  onExit?: () => void
  /** Short label shown next to the progress bar, e.g. the topic. */
  title?: string
}

interface Result {
  item: QuizItem
  correct: boolean
}

export function QuizSession({ items, mode, actions, onExit, title }: QuizSessionProps) {
  const { recordAnswer, play } = useProgress()
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<Result[]>([])
  const [combo, setCombo] = useState(0)
  const done = index >= items.length

  function handleAnswer(correct: boolean) {
    const item = items[index]
    recordAnswer(item.id, correct, mode)
    setResults((r) => [...r, { item, correct }])
    const nextCombo = correct ? combo + 1 : 0
    setCombo(nextCombo)
    if (correct && nextCombo > 0 && nextCombo % 5 === 0) play('streak')
    else play(correct ? 'correct' : 'wrong')
    haptic(correct ? 'light' : 'error')
  }

  if (done) return <Summary results={results} actions={actions} />

  const progress = index / items.length
  return (
    <div className={styles.session}>
      <div className={styles.top}>
        {onExit && (
          <button type="button" className={styles.exit} onClick={onExit} aria-label="End session">
            ✕
          </button>
        )}
        <div className={styles.topMain}>
          {title && <p className={styles.title}>{title}</p>}
          <RoadProgress value={progress} label={`${index} of ${items.length} done`} />
        </div>
      </div>
      <QuestionCard
        key={`${items[index].id}-${index}`}
        item={items[index]}
        number={index + 1}
        total={items.length}
        onAnswer={handleAnswer}
        onNext={() => setIndex((i) => i + 1)}
        nextLabel={index + 1 === items.length ? 'See results' : 'Next'}
        banner={
          combo >= 3 ? (
            <span className={styles.combo} key={combo}>
              <span aria-hidden="true">🔥</span> {combo} in a row
            </span>
          ) : null
        }
      />
    </div>
  )
}

function Summary({ results, actions }: { results: Result[]; actions: ReactNode }) {
  const right = results.filter((r) => r.correct).length
  const missed = results.filter((r) => !r.correct)
  const pct = results.length ? right / results.length : 0
  const headline = pct === 1 ? 'Perfect round!' : pct >= 0.8 ? 'Great work!' : pct >= 0.6 ? 'Good effort!' : 'Keep practicing!'
  const mood = pct === 1 ? 'cheer' : pct >= 0.8 ? 'cool' : pct >= 0.6 ? 'happy' : 'think'

  return (
    <section className={styles.summary} aria-labelledby="summary-title">
      {pct >= 0.8 && <Confetti />}
      <div className={styles.summaryArt}>
        <Mascot mood={mood} size={170} />
      </div>
      <h1 id="summary-title" className={styles.summaryTitle}>
        {headline}
      </h1>
      <p className={styles.score}>
        {right} of {results.length} correct
      </p>
      {missed.length > 0 && (
        <div className={ui.card}>
          <h2 className={styles.missedTitle}>Review these</h2>
          <p className={ui.muted}>They’re saved to your Review list until you get each one right 3 times in a row.</p>
          <ul className={styles.missed}>
            {missed.map(({ item }) => (
              <li key={item.id}>
                <p className={styles.missedPrompt}>{item.prompt}</p>
                <p className={styles.missedAnswer}>
                  <span aria-hidden="true">✓ </span>
                  {item.correct}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className={styles.actions}>{actions}</div>
    </section>
  )
}
