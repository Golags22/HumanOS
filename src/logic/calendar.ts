/** Weeks, months and short date words used across screens. Pure. */
import { dayKey } from './time'

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const parseDay = (d: string) => new Date(`${d}T12:00:00`)
export const addDays = (d: string, n: number) => { const x = parseDay(d); x.setDate(x.getDate() + n); return dayKey(x) }
/** Monday of the week holding `d`. */
export function weekStart(d: string): string {
  const x = parseDay(d)
  const back = (x.getDay() + 6) % 7
  return addDays(d, -back)
}
/** ISO week number. */
export function isoWeek(d: string): number {
  const x = parseDay(d)
  x.setDate(x.getDate() + 3 - ((x.getDay() + 6) % 7))
  const jan4 = new Date(x.getFullYear(), 0, 4)
  return 1 + Math.round(((x.getTime() - jan4.getTime()) / 86_400_000 - 3 + ((jan4.getDay() + 6) % 7)) / 7)
}
export const monthKey = (d: string) => d.slice(0, 7)
export const monthName = (m: string) => LONG[Number(m.slice(5, 7)) - 1]
export const prevMonth = (m: string) => { const [y, mo] = m.split('-').map(Number); return mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, '0')}` }
export const shortDay = (d: string) => { const x = parseDay(d); return `${x.getDate()} ${SHORT[x.getMonth()]}` }
export const weekdayDay = (d: string) => { const x = parseDay(d); return `${WD[x.getDay()]} ${x.getDate()}` }
export const weekdayShort = (d: string) => { const x = parseDay(d); return `${WD[x.getDay()].slice(0, 3)} ${x.getDate()}` }
export const longDay = (d: string) => { const x = parseDay(d); return `${WD[x.getDay()]}, ${x.getDate()} ${LONG[x.getMonth()]}` }
/** “Week 51 · 14–20 December” */
export function weekLabel(start: string): string {
  const end = addDays(start, 6), a = parseDay(start), b = parseDay(end)
  const range = a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${LONG[b.getMonth()]}` : `${a.getDate()} ${SHORT[a.getMonth()]} – ${b.getDate()} ${SHORT[b.getMonth()]}`
  return `Week ${isoWeek(start)} · ${range}`
}
export const quarterOf = (d: string) => `${d.slice(0, 4)}-Q${Math.floor((Number(d.slice(5, 7)) - 1) / 3) + 1}`
export const dayMonth = (d: string) => { const x = parseDay(d); return `${x.getDate()} ${LONG[x.getMonth()]}` }
