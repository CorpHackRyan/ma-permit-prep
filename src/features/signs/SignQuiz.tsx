import { useState } from 'react'
import { SIGNS } from '../../content/signs/catalog'
import { buildSignQuiz } from '../../lib/signQuiz'
import ui from '../../styles/ui.module.css'
import { QuizSession } from '../quiz/QuizSession'

export function SignQuiz() {
  const [round, setRound] = useState(0)
  const [items, setItems] = useState(() => buildSignQuiz(SIGNS, 10))
  return (
    <QuizSession
      key={round}
      items={items}
      mode="signs"
      title="🛑 Sign quiz"
      actions={
        <button
          type="button"
          className={`${ui.button} ${ui.block}`}
          onClick={() => {
            setItems(buildSignQuiz(SIGNS, 10))
            setRound((r) => r + 1)
          }}
        >
          10 more signs
        </button>
      }
    />
  )
}
