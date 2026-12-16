/** Dates and greetings. Pure functions; `now` is always passed in so they are testable. */

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** “Monday, 14 December” as on the Today header. */
export function longDate(d: Date): string {
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`
}

/** Approved boundaries: morning until 12:00, afternoon until 18:00, evening after. */
export type DayPart = 'morning' | 'afternoon' | 'evening'
export function dayPart(d: Date): DayPart {
  const h = d.getHours()
  if (h < 12) return 'morning'
  if (h < 18) return 'afternoon'
  return 'evening'
}

export function greeting(d: Date): string {
  return { morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening' }[dayPart(d)]
}

export function isAfterNoon(d: Date): boolean {
  return d.getHours() >= 12
}

function hhmm(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/**
 * Capture time as shown in the design: “Today, 14:12”, “Yesterday, 21:05”,
 * the weekday within the last week (“Saturday, 18:02”), else “12 Dec”.
 */
export function capturedLabel(iso: string, now: Date): string {
  const d = new Date(iso)
  const days = Math.round((startOfDay(now).getTime() - startOfDay(d).getTime()) / 86_400_000)
  if (days === 0) return `Today, ${hhmm(d)}`
  if (days === 1) return `Yesterday, ${hhmm(d)}`
  if (days > 1 && days < 7) return `${WEEKDAYS[d.getDay()]}, ${hhmm(d)}`
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`
}

/** “Edited 2 Dec” for notes. */
export function editedLabel(iso: string): string {
  const d = new Date(iso)
  return `Edited ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}
