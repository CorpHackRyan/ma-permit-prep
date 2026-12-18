import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useProgress } from '../../app/progressContext'
import { QUESTION_BANK } from '../../content/questions'
import { reviewQueue } from '../../lib/scheduler'
import ui from '../../styles/ui.module.css'
import { QuizSession } from '../quiz/QuizSession'
import { SESSION_SIZE } from './PracticeRunPage'

export function ReviewPage() {
  const { stats } = useProgress()
  const navigate = useNavigate()
  const [round, setRound] = useState(0)
  const [items, setItems] = useState(() => reviewQueue(QUESTION_BANK, stats).slice(0, SESSION_SIZE))
  const remaining = reviewQueue(QUESTION_BANK, stats).length

  if (items.length === 0) {
    return (
      <div className={ui.stack} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '4rem' }} aria-hidden="true">
          🧹
        </div>
        <h1>Nothing to review</h1>
        <p className={ui.lede}>Questions you miss show up here. Answer each one right 3 times in a row to clear it.</p>
        <Link to="/practice/mixed" className={`${ui.button} ${ui.block}`} viewTransition>
          Practice a Quick 10
        </Link>
      </div>
    )
  }

  return (
    <div className={ui.stack}>
      <QuizSession
        key={round}
        title="🎯 Review missed"
        items={items}
        mode="review"
        onExit={() => navigate('/practice', { viewTransition: true })}
        actions={
          <>
            {remaining > 0 ? (
              <button
                type="button"
                className={`${ui.button} ${ui.block}`}
                onClick={() => {
                  setItems(reviewQueue(QUESTION_BANK, stats).slice(0, SESSION_SIZE))
                  setRound((r) => r + 1)
                }}
              >
                Keep reviewing ({remaining} left)
              </button>
            ) : (
              <p className={ui.muted}>🧹 Review list cleared!</p>
            )}
            <Link to="/practice" className={`${ui.button} ${ui.ghost} ${ui.block}`} viewTransition>
              Back to Practice
            </Link>
          </>
        }
      />
    </div>
  )
}
