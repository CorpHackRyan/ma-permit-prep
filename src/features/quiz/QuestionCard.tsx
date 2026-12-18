import { useEffect, useMemo, useRef, useState } from 'react'
import { useProgress } from '../../app/progressContext'
import { Citation } from '../../components/Citation'
import { Diagram } from '../../content/diagrams/Diagram'
import { getSign } from '../../content/signs/catalog'
import { RoadSign } from '../../content/signs/RoadSign'
import { shuffle } from '../../lib/rng'
import type { QuizItem } from '../../content/types'
import styles from './QuestionCard.module.css'

const LETTERS = ['A', 'B', 'C', 'D']

interface QuestionCardProps {
  item: QuizItem
  number: number
  total: number
  onAnswer: (correct: boolean) => void
  onNext: () => void
  nextLabel?: string
  /** Shown above the prompt, e.g. a combo streak. */
  banner?: React.ReactNode
}

export function QuestionCard({ item, number, total, onAnswer, onNext, nextLabel = 'Next', banner }: QuestionCardProps) {
  const choices = useMemo(() => shuffle([item.correct, ...item.wrong]), [item])
  const { state, toggleStar } = useProgress()
  const canStar = !item.id.startsWith('sign:')
  const starred = state.starred.includes(item.id)
  const [speaking, setSpeaking] = useState(false)
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

  // Stop reading aloud when the question changes or the card goes away.
  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  function readAloud() {
    const synth = window.speechSynthesis
    if (speaking) {
      synth.cancel()
      setSpeaking(false)
      return
    }
    const text = picked
      ? `${picked === item.correct ? 'Correct.' : `The answer is: ${item.correct}.`} ${item.explanation}`
      : `${item.prompt} ${pictures ? '' : choices.map((c, i) => `${LETTERS[i]}: ${c}.`).join(' ')}`
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'
    u.rate = 0.95
    u.onend = () => setSpeaking(false)
    u.onerror = () => setSpeaking(false)
    synth.cancel()
    synth.speak(u)
    setSpeaking(true)
  }
  const [picked, setPicked] = useState<string | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const feedbackRef = useRef<HTMLDivElement>(null)
  const answered = picked !== null
  const pictures = item.choiceKind === 'sign'
  const display = (c: string) => (pictures ? (getSign(c)?.name ?? c) : c)
  const gotIt = picked === item.correct

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (!answered) return
    nextRef.current?.focus({ preventScroll: true })
    // Bring the explanation (the learning moment) into view above the sticky Next button.
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    feedbackRef.current?.scrollIntoView?.({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  }, [answered])

  function pick(choice: string) {
    if (answered) return
    setPicked(choice)
    onAnswer(choice === item.correct)
  }

  // Keyboard: 1–4 or A–D to answer (Enter activates the focused Next button).
  useEffect(() => {
    if (answered) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const idx = '1234'.includes(e.key) ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase())
      if (idx < 0 || idx >= choices.length) return
      setPicked(choices[idx])
      onAnswer(choices[idx] === item.correct)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [answered, choices, item.correct, onAnswer])

  return (
    <article className={styles.card} aria-labelledby={`q-${item.id}`}>
      <div className={styles.meta}>
        <span>
          Question {number} of {total}
        </span>
        {banner}
        <span className={styles.tools}>
          {canSpeak && (
            <button type="button" className={styles.tool} onClick={readAloud} aria-pressed={speaking} aria-label={speaking ? 'Stop reading' : 'Read aloud'}>
              <span aria-hidden="true">{speaking ? '⏹' : '🔈'}</span>
            </button>
          )}
          {canStar && (
            <button
              type="button"
              className={`${styles.tool} ${starred ? styles.starOn : ''}`}
              onClick={() => toggleStar(item.id)}
              aria-pressed={starred}
              aria-label="Save for later"
            >
              <span aria-hidden="true">{starred ? '★' : '☆'}</span>
            </button>
          )}
        </span>
      </div>

      {item.signId && (
        <div className={styles.visual}>
          <RoadSign id={item.signId} size={124} concealName />
        </div>
      )}
      {item.diagramId && (
        <div className={styles.visual}>
          <Diagram id={item.diagramId} reveal={answered} />
        </div>
      )}

      <h2 id={`q-${item.id}`} ref={headingRef} tabIndex={-1} className={styles.prompt}>
        {item.prompt}
      </h2>

      <ul className={`${styles.choices} ${pictures ? styles.pictureChoices : ''}`} role="list">
        {choices.map((choice, i) => {
          const isCorrect = choice === item.correct
          const state = !answered ? '' : isCorrect ? styles.right : choice === picked ? styles.wrong : styles.dim
          return (
            <li key={choice}>
              <button
                type="button"
                className={`${styles.choice} ${state}`}
                aria-disabled={answered}
                aria-pressed={choice === picked}
                onClick={() => pick(choice)}
              >
                <span className={styles.letter} aria-hidden="true">
                  {answered && isCorrect ? '✓' : answered && choice === picked ? '✗' : LETTERS[i]}
                </span>
                {pictures ? (
                  <span className={styles.choicePicture}>
                    <RoadSign id={choice} size={84} concealName={!answered} />
                    {answered && <span className={styles.choiceCaption}>{display(choice)}</span>}
                    {!answered && <span className="visually-hidden">Sign {LETTERS[i]}</span>}
                  </span>
                ) : (
                  <span className={styles.choiceText}>{choice}</span>
                )}
                {answered && isCorrect && <span className="visually-hidden">(correct answer)</span>}
                {answered && !isCorrect && choice === picked && <span className="visually-hidden">(your answer, incorrect)</span>}
              </button>
            </li>
          )
        })}
      </ul>

      <div aria-live="polite">
        {answered && (
          <div ref={feedbackRef} className={`${styles.feedback} ${gotIt ? styles.feedbackRight : styles.feedbackWrong}`}>
            <p className={styles.verdict}>{gotIt ? pickPraise(item.id) : 'Not quite.'}</p>
            {!gotIt && (
              <p className={styles.answerLine}>
                Answer: <strong>{display(item.correct)}</strong>
              </p>
            )}
            <p className={styles.explanation}>{item.explanation}</p>
            <Citation source={item.source} />
          </div>
        )}
      </div>

      {answered && (
        <div className={styles.next}>
          <button ref={nextRef} type="button" className={styles.nextButton} onClick={onNext}>
            {nextLabel} <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </article>
  )
}

const PRAISE = ['Correct!', 'Nice!', 'You got it!', 'Exactly right.', 'Nailed it!', 'Yes!']

/** Stable per question so re-renders don't reshuffle the message. */
function pickPraise(id: string): string {
  let h = 0
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return PRAISE[h % PRAISE.length]
}
