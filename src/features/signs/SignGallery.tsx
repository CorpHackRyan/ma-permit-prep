import { useEffect, useRef, useState } from 'react'
import { CATEGORY_LABELS, SIGNS, type SignCategory, type SignMeta } from '../../content/signs/catalog'
import { RoadSign } from '../../content/signs/RoadSign'
import ui from '../../styles/ui.module.css'
import styles from './Signs.module.css'

const CATEGORIES = Object.keys(CATEGORY_LABELS) as SignCategory[]

/** Shape & color basics: Driver's Manual Ch. 4, p. 85. */
const SHAPES = [
  { id: 'stop', text: 'Octagon = STOP' },
  { id: 'yield', text: 'Triangle = YIELD' },
  { id: 'railroad-advance', text: 'Circle = railroad ahead' },
  { id: 'no-passing-zone', text: 'Pennant = no passing zone' },
  { id: 'crossroad', text: 'Diamond = warning' },
  { id: 'school-zone', text: 'Pentagon = school' },
]

export function SignGallery() {
  const [filter, setFilter] = useState<SignCategory | 'all'>('all')
  const [open, setOpen] = useState<SignMeta | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) {
      if (typeof d.showModal === 'function') d.showModal()
      else d.setAttribute('open', '')
    }
  }, [open])

  function close() {
    const d = dialogRef.current
    if (d?.open) {
      if (typeof d.close === 'function') d.close()
      else d.removeAttribute('open')
    }
    setOpen(null)
  }

  const shown = SIGNS.filter((s) => filter === 'all' || s.category === filter)

  return (
    <div className={ui.stack}>
      <section className={ui.card} aria-labelledby="shapes-title">
        <h2 id="shapes-title" className={styles.h2}>
          Shapes to know
        </h2>
        <ul className={styles.shapes}>
          {SHAPES.map((s) => (
            <li key={s.id}>
              <RoadSign id={s.id} size={48} decorative />
              <span>{s.text}</span>
            </li>
          ))}
        </ul>
        <p className={styles.cite}>📖 MA Driver’s Manual, Ch. 4, p. 85</p>
      </section>

      <div className={styles.chips} role="group" aria-label="Filter by type">
        {(['all', ...CATEGORIES] as const).map((c) => (
          <button key={c} type="button" className={styles.chip} aria-pressed={filter === c} onClick={() => setFilter(c)}>
            {c === 'all' ? 'All' : CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      <ul className={styles.gallery} role="list">
        {shown.map((s) => (
          <li key={s.id}>
            <button type="button" className={styles.tile} onClick={() => setOpen(s)}>
              <RoadSign id={s.id} size="100%" className={styles.tileSign} decorative />
              <span className={styles.tileName}>{s.name}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog ref={dialogRef} className={styles.dialog} onClose={() => setOpen(null)} onClick={(e) => e.target === dialogRef.current && close()} aria-labelledby="sign-dialog-title">
        {open && (
          <div className={styles.dialogBody}>
            <RoadSign id={open.id} size={180} />
            <h2 id="sign-dialog-title" className={styles.dialogTitle}>
              {open.name}
            </h2>
            <p className={styles.dialogMeaning}>{open.meaning}</p>
            <p className={styles.cite}>
              {CATEGORY_LABELS[open.category]} ·{' '}
              {open.inManual ? `📖 MA Driver’s Manual, Ch. 4, p. ${open.page}` : 'A common sign, but not pictured in the MA manual.'}
            </p>
            <button type="button" className={`${ui.button} ${ui.block}`} onClick={close} autoFocus>
              Done
            </button>
          </div>
        )}
      </dialog>
    </div>
  )
}
