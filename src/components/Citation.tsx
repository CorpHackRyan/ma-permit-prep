import type { Source } from '../content/types'
import styles from './Citation.module.css'

/** "MA Driver's Manual · Ch. 4, p. 84 · Signs": every fact shows where it came from. */
export function Citation({ source }: { source: Source }) {
  return (
    <p className={styles.cite}>
      <span aria-hidden="true">📖</span> MA Driver’s Manual · Ch. {source.chapter}, p. {source.page} · {source.section}
    </p>
  )
}
