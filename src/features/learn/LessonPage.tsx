import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { QUESTION_BANK } from '../../content/questions'
import { TOPICS } from '../../content/topics'
import { Diagram } from '../../content/diagrams/Diagram'
import { RoadSign } from '../../content/signs/RoadSign'
import { buildLesson } from '../../lib/lessons'
import ui from '../../styles/ui.module.css'
import styles from './Learn.module.css'

export function LessonPage() {
  const { topicId } = useParams()
  const topic = TOPICS.find((t) => t.id === topicId)
  const lesson = useMemo(() => (topic ? buildLesson(QUESTION_BANK, topic.id) : []), [topic])

  if (!topic) {
    return (
      <div className={ui.stack}>
        <h1>Topic not found</h1>
        <Link to="/learn">Back to Learn</Link>
      </div>
    )
  }

  const idx = TOPICS.indexOf(topic)
  const next = TOPICS[idx + 1]
  const shownDiagrams = new Set<string>()
  const shownSigns = new Set<string>()

  return (
    <div className={ui.stack}>
      <Link to="/learn" className={styles.back} viewTransition>
        ‹ All topics
      </Link>
      <header className={styles.lessonHeader}>
        <span className={styles.lessonEmoji} aria-hidden="true">
          {topic.emoji}
        </span>
        <div>
          <p className={ui.eyebrow}>Chapter {topic.chapter}</p>
          <h1 className={ui.pageTitle}>{topic.title}</h1>
          <p className={ui.muted}>{topic.blurb}</p>
        </div>
      </header>

      {lesson.map((section) => (
        <section key={section.title} className={ui.card} aria-labelledby={`sec-${section.firstPage}-${section.title}`}>
          <h2 id={`sec-${section.firstPage}-${section.title}`} className={styles.sectionTitle}>
            {section.title}
            <span className={styles.pages}>
              p. {section.firstPage}
              {section.lastPage !== section.firstPage && `–${section.lastPage}`}
            </span>
          </h2>
          <ul className={styles.facts}>
            {section.facts.map((f) => {
              const showDiagram = f.diagramId && !shownDiagrams.has(f.diagramId)
              const showSign = f.signId && !shownSigns.has(f.signId)
              if (f.diagramId) shownDiagrams.add(f.diagramId)
              if (f.signId) shownSigns.add(f.signId)
              return (
                <li key={f.qid} className={showSign ? styles.factWithSign : undefined}>
                  {showSign && <RoadSign id={f.signId!} size={56} className={styles.factSign} />}
                  <span>{f.text}</span>
                  {showDiagram && <Diagram id={f.diagramId!} className={styles.factDiagram} />}
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <div className={ui.actionBar}>
        <Link to={`/practice/${topic.id}`} className={`${ui.button} ${ui.block}`} viewTransition>
          Quiz me on this topic
        </Link>
      </div>
      {next && (
        <Link to={`/learn/${next.id}`} className={`${ui.button} ${ui.ghost} ${ui.block}`} viewTransition>
          Next topic: {next.emoji} {next.title} ›
        </Link>
      )}
    </div>
  )
}
