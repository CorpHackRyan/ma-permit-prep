import styles from './RoadProgress.module.css'

/** Progress bar drawn as a road: a little car drives toward the checkered flag. */
export function RoadProgress({ value, label }: { value: number; label: string }) {
  const v = Math.max(0, Math.min(1, value))
  return (
    <div className={styles.road} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)}>
      <div className={styles.lane} />
      <div className={styles.flag} aria-hidden="true" />
      <div className={styles.car} style={{ left: `calc(${v} * (100% - 2.6rem))` }} aria-hidden="true">
        <svg viewBox="0 0 40 22" width="34" height="19">
          <rect x="2" y="8" width="36" height="10" rx="5" fill="#ffd23f" stroke="#1a1d21" strokeWidth="2" />
          <path d="M10 9 Q12 2 20 2 Q28 2 30 9 Z" fill="#cfeaf7" stroke="#1a1d21" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="11" cy="18" r="3.5" fill="#1a1d21" />
          <circle cx="29" cy="18" r="3.5" fill="#1a1d21" />
          <circle cx="36" cy="12" r="1.6" fill="#fff8d0" />
        </svg>
      </div>
    </div>
  )
}
