import { useState } from 'react'
import { SIGNS, type SignMeta } from '../../content/signs/catalog'
import { RoadSign } from '../../content/signs/RoadSign'
import { shuffle } from '../../lib/rng'
import { haptic } from '../../lib/sound'
import { useProgress } from '../../app/progressContext'
import ui from '../../styles/ui.module.css'
import styles from './Signs.module.css'

function newDeck(): SignMeta[] {
  return shuffle(SIGNS.filter((s) => s.inManual))
}

/** Self-check flashcards: "Still learning" cards go to the back of the deck. */
export function Flashcards() {
  const { play } = useProgress()
  const [deck, setDeck] = useState(newDeck)
  const [total] = useState(() => SIGNS.filter((s) => s.inManual).length)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState(0)

  if (deck.length === 0) {
    return (
      <div className={`${ui.card} ${styles.deckDone}`}>
        <div className={styles.bigEmoji} aria-hidden="true">
          🛑✨
        </div>
        <h2>Deck complete!</h2>
        <p className={ui.muted}>You went through all {total} signs. Try the Quiz tab to lock them in.</p>
        <button
          type="button"
          className={`${ui.button} ${ui.block}`}
          onClick={() => {
            setDeck(newDeck())
            setKnown(0)
          }}
        >
          Shuffle and go again
        </button>
      </div>
    )
  }

  const card = deck[0]

  function answer(gotIt: boolean) {
    haptic()
    play(gotIt ? 'correct' : 'tap')
    setFlipped(false)
    setDeck((d) => (gotIt ? d.slice(1) : [...d.slice(1), d[0]]))
    if (gotIt) setKnown((k) => k + 1)
  }

  return (
    <div className={ui.stack}>
      <div className={ui.row}>
        <div className={ui.bar} style={{ flex: 1 }} aria-hidden="true">
          <div className={ui.barFill} style={{ width: `${(known / total) * 100}%` }} />
        </div>
        <span className={ui.muted}>
          {known}/{total}
        </span>
      </div>

      <button
        type="button"
        className={`${styles.flashcard} ${flipped ? styles.flipped : ''}`}
        onClick={() => {
          setFlipped((f) => !f)
          haptic()
        }}
        aria-label={flipped ? `${card.name}. ${card.meaning}. Tap to flip back.` : 'Road sign. Tap to reveal its meaning.'}
      >
        <span className={styles.face} aria-hidden="true">
          <RoadSign id={card.id} size={170} concealName />
          <span className={styles.hint}>Tap to flip</span>
        </span>
        <span className={`${styles.face} ${styles.back}`} aria-hidden="true">
          <RoadSign id={card.id} size={84} />
          <strong className={styles.cardName}>{card.name}</strong>
          <span>{card.meaning}</span>
          <span className={styles.cite}>📖 Ch. 4, p. {card.page}</span>
        </span>
      </button>

      <div className={styles.flashActions}>
        <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={() => answer(false)}>
          Still learning
        </button>
        <button type="button" className={ui.button} onClick={() => answer(true)}>
          Got it ✓
        </button>
      </div>
    </div>
  )
}
