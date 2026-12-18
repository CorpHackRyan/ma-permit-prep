import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useProgress } from '../../app/progressContext'
import { Mascot } from '../../components/Mascot'
import { QUESTION_BANK } from '../../content/questions'
import { TOPICS } from '../../content/topics'
import { poolFor, SPECIAL_MODES, type SpecialMode } from '../../lib/pools'
import { pickPracticeSet } from '../../lib/scheduler'
import ui from '../../styles/ui.module.css'
import { QuizSession } from '../quiz/QuizSession'

export const SESSION_SIZE = 10

export function PracticeRunPage() {
  const { topicId = 'mixed' } = useParams()
  const navigate = useNavigate()
  const { stats, state } = useProgress()
  const topic = TOPICS.find((t) => t.id === topicId)
  const special = topicId in SPECIAL_MODES ? (topicId as SpecialMode) : null

  const pick = () =>
    pickPracticeSet(special ? poolFor(special, QUESTION_BANK, state.starred) : QUESTION_BANK, stats, {
      topic: topic?.id,
      size: SESSION_SIZE,
    })
  const [round, setRound] = useState(0)
  // Pick once per round so answering doesn't reshuffle the set mid-session.
  const [items, setItems] = useState(pick)

  if (!special && !topic) {
    return (
      <div className={ui.stack}>
        <h1>Topic not found</h1>
        <Link to="/practice">Back to Practice</Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className={ui.stack} style={{ textAlign: 'center', justifyItems: 'center' }}>
        <Mascot mood="think" size={160} />
        <h1>No saved questions yet</h1>
        <p className={ui.lede}>Tap the ☆ on any question to save it here for later.</p>
        <Link to="/practice/mixed" className={`${ui.button} ${ui.block}`} viewTransition>
          Practice a Quick 10
        </Link>
      </div>
    )
  }

  const title = topic ? `${topic.emoji} ${topic.title}` : `${SPECIAL_MODES[special!].emoji} ${SPECIAL_MODES[special!].title}`
  return (
    <div className={ui.stack}>
      <QuizSession
        key={round}
        title={title}
        items={items}
        mode="practice"
        onExit={() => navigate('/practice', { viewTransition: true })}
        actions={
          <>
            <button
              type="button"
              className={`${ui.button} ${ui.block}`}
              onClick={() => {
                setItems(pick())
                setRound((r) => r + 1)
              }}
            >
              Another round
            </button>
            {topic && (
              <Link to={`/learn/${topic.id}`} className={`${ui.button} ${ui.secondary} ${ui.block}`} viewTransition>
                Study notes: {topic.title}
              </Link>
            )}
            <Link to="/practice" className={`${ui.button} ${ui.ghost} ${ui.block}`} viewTransition>
              All topics
            </Link>
          </>
        }
      />
    </div>
  )
}
