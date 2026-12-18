import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useProgress } from '../../app/progressContext'
import { QUESTION_BANK } from '../../content/questions'
import { TOPICS } from '../../content/topics'
import type { TopicId } from '../../content/types'
import { pickPracticeSet } from '../../lib/scheduler'
import ui from '../../styles/ui.module.css'
import { QuizSession } from '../quiz/QuizSession'

export const SESSION_SIZE = 10

export function PracticeRunPage() {
  const { topicId = 'mixed' } = useParams()
  const navigate = useNavigate()
  const { stats } = useProgress()
  const topic = TOPICS.find((t) => t.id === topicId)
  const [round, setRound] = useState(0)
  // Pick once per round so answering doesn't reshuffle the set mid-session.
  const [items, setItems] = useState(() =>
    pickPracticeSet(QUESTION_BANK, stats, { topic: topic?.id as TopicId | undefined, size: SESSION_SIZE }),
  )

  if (topicId !== 'mixed' && !topic) {
    return (
      <div className={ui.stack}>
        <h1>Topic not found</h1>
        <Link to="/practice">Back to Practice</Link>
      </div>
    )
  }

  return (
    <div className={ui.stack}>
      <QuizSession
        key={round}
        title={topic ? `${topic.emoji} ${topic.title}` : '🎲 Quick 10'}
        items={items}
        mode="practice"
        onExit={() => navigate('/practice', { viewTransition: true })}
        actions={
          <>
            <button
              type="button"
              className={`${ui.button} ${ui.block}`}
              onClick={() => {
                setItems(pickPracticeSet(QUESTION_BANK, stats, { topic: topic?.id as TopicId | undefined, size: SESSION_SIZE }))
                setRound((r) => r + 1)
              }}
            >
              Another 10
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
