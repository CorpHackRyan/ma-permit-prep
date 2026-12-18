/** Local-calendar day key, e.g. "2027-02-10". */
export function dayKey(ms: number): string {
  const d = new Date(ms)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

/** Parse "YYYY-MM-DD" as local midnight. */
export function parseDayKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Whole calendar days from `fromMs`'s day to `toKey` (0 = same day, negative = past). */
export function daysUntil(toKey: string, fromMs: number): number {
  const from = parseDayKey(dayKey(fromMs)).getTime()
  const to = parseDayKey(toKey).getTime()
  return Math.round((to - from) / 86_400_000)
}

export function addDays(key: string, n: number): string {
  const d = parseDayKey(key)
  d.setDate(d.getDate() + n)
  return dayKey(d.getTime())
}
