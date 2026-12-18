import { useProgress } from '../../app/progressContext'
import { CHECKLIST_FORM, CHECKLIST_PDF, DOC_SECTIONS, GENERAL_RULES, PERMIT_DAY_STEPS } from '../../content/documents'
import { allCovered, sectionCovered } from '../../lib/checklist'
import { haptic } from '../../lib/sound'
import ui from '../../styles/ui.module.css'
import styles from './Ready.module.css'

export function ReadyPage() {
  const { state, toggleChecklist, play } = useProgress()
  const checked = state.checklist
  const complete = allCovered(checked)
  const stepsDone = PERMIT_DAY_STEPS.filter((_, i) => checked[`step-${i}`]).length

  function toggle(id: string) {
    const turningOn = !checked[id]
    toggleChecklist(id)
    haptic()
    if (turningOn) play('tap')
  }

  return (
    <div className={ui.stack}>
      <header>
        <p className={ui.eyebrow}>Permit day</p>
        <h1 className={ui.pageTitle}>Get ready 📋</h1>
        <p className={ui.lede}>What to bring and what happens at the RMV. Check things off as you gather them.</p>
      </header>

      <a className={styles.pdf} href={CHECKLIST_PDF} target="_blank" rel="noopener">
        <span className={styles.pdfIcon} aria-hidden="true">
          PDF
        </span>
        <span>
          <strong>Official RMV documents checklist</strong>
          <span className={styles.pdfSub}>Standard Class D or M license · form {CHECKLIST_FORM.replace('_', ' ')}</span>
        </span>
        <span aria-hidden="true">↗</span>
      </a>
      <p className={styles.note}>
        This RMV form is dated June 2023 and covers a Standard license (not REAL ID). Requirements can change: confirm at Mass.Gov/ID or
        Mass.Gov/myRMV before your appointment.
      </p>

      <section className={ui.card} aria-labelledby="docs-title">
        <div className={styles.sectionHead}>
          <h2 id="docs-title" className={styles.h2}>
            Documents to bring
          </h2>
          <span className={`${styles.status} ${complete ? styles.statusDone : ''}`}>{complete ? '✓ All set' : 'In progress'}</span>
        </div>
        <ul className={styles.rules}>
          {GENERAL_RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>

        {DOC_SECTIONS.map((section) => {
          const covered = sectionCovered(section.id, checked)
          return (
            <details key={section.id} className={styles.docSection} open={!covered}>
              <summary>
                <span className={`${styles.tick} ${covered ? styles.tickOn : ''}`} aria-hidden="true">
                  {covered ? '✓' : ''}
                </span>
                <span className={styles.docTitle}>
                  {section.title}
                  <span className="visually-hidden">{covered ? ' (covered)' : ' (not covered yet)'}</span>
                </span>
              </summary>
              <p className={styles.summary}>{section.summary}</p>
              {section.groups.map((g) => (
                <fieldset key={g.id} className={styles.group}>
                  <legend>
                    <strong>{g.title}</strong>
                    <span>{g.rule}</span>
                  </legend>
                  {g.options.map((o) => (
                    <label key={o.id} className={styles.option}>
                      <input type="checkbox" checked={!!checked[o.id]} onChange={() => toggle(o.id)} />
                      <span>
                        {o.label}
                        {o.notes && (
                          <ul className={styles.optionNotes}>
                            {o.notes.map((n) => (
                              <li key={n}>{n}</li>
                            ))}
                          </ul>
                        )}
                      </span>
                    </label>
                  ))}
                </fieldset>
              ))}
            </details>
          )
        })}
        <p className={styles.cite}>Source: RMV {CHECKLIST_FORM.replace('_', ' ')}. If you’re under 18, the Alternative Residency Affidavit can prove residency.</p>
      </section>

      <section className={ui.card} aria-labelledby="steps-title">
        <div className={styles.sectionHead}>
          <h2 id="steps-title" className={styles.h2}>
            At the RMV
          </h2>
          <span className={styles.status}>
            {stepsDone}/{PERMIT_DAY_STEPS.length}
          </span>
        </div>
        <ol className={styles.steps}>
          {PERMIT_DAY_STEPS.map((step, i) => (
            <li key={step.text}>
              <label className={styles.option}>
                <input type="checkbox" checked={!!checked[`step-${i}`]} onChange={() => toggle(`step-${i}`)} />
                <span>
                  {step.text} <span className={styles.page}>p. {step.page}</span>
                </span>
              </label>
            </li>
          ))}
        </ol>
        <p className={styles.cite}>📖 MA Driver’s Manual, Ch. 1</p>
      </section>
    </div>
  )
}
