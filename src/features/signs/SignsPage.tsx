import { useSearchParams } from 'react-router'
import ui from '../../styles/ui.module.css'
import { Flashcards } from './Flashcards'
import { SignGallery } from './SignGallery'
import { SignQuiz } from './SignQuiz'
import styles from './Signs.module.css'

const TABS = [
  { id: 'gallery', label: 'Gallery' },
  { id: 'flashcards', label: 'Flashcards' },
  { id: 'quiz', label: 'Quiz' },
] as const

type TabId = (typeof TABS)[number]['id']

export function SignsPage() {
  const [params, setParams] = useSearchParams()
  const tab: TabId = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'gallery') as TabId

  return (
    <div className={ui.stack}>
      <header>
        <h1 className={ui.pageTitle}>Road signs</h1>
        <p className={ui.lede}>Shape and color tell you a lot before you can read a sign.</p>
      </header>

      <div className={styles.segmented} role="tablist" aria-label="Sign study mode">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            className={styles.segment}
            onClick={() => setParams(t.id === 'gallery' ? {} : { tab: t.id }, { replace: true, viewTransition: true })}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'gallery' && <SignGallery />}
        {tab === 'flashcards' && <Flashcards />}
        {tab === 'quiz' && <SignQuiz />}
      </div>
    </div>
  )
}
