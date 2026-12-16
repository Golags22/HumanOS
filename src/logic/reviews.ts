/** Review schedule and history. Pure; dates are YYYY-MM-DD. */
import { addDays, parseDay, monthKey, shortDay } from './calendar'
import { dayKey } from './time'

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const dayWithWeekday = (d: string) => `${WD[parseDay(d).getDay()]} ${shortDay(d)}`

/** Weekly review: the next Sunday (today when it is Sunday). */
export const nextWeekly = (today: string) => addDays(today, (7 - parseDay(today).getDay()) % 7)
/** Monthly scoring: the last day of the month. */
export function nextMonthly(today: string): string {
  const x = parseDay(today)
  return dayKey(new Date(x.getFullYear(), x.getMonth() + 1, 0))
}
const lastSundayOf = (year: number, month0: number) => {
  const last = new Date(year, month0 + 1, 0)
  last.setDate(last.getDate() - last.getDay())
  return dayKey(last)
}
/** Quarterly: the last Sunday of the quarter’s final month; if already past, the next quarter’s. */
export function nextQuarterly(today: string): string {
  const x = parseDay(today)
  const qEnd = Math.floor(x.getMonth() / 3) * 3 + 2
  const d = lastSundayOf(x.getFullYear(), qEnd)
  if (d >= today) return d
  const n = qEnd + 3
  return lastSundayOf(x.getFullYear() + Math.floor(n / 12), n % 12)
}
/** Year in review: the last Sunday of December. */
export function nextYearly(today: string): string {
  const y = parseDay(today).getFullYear()
  const d = lastSundayOf(y, 11)
  return d >= today ? d : lastSundayOf(y + 1, 11)
}

export function history(weeklyDone: Record<string, boolean>, scoredMonths: string[], quarters: string[]): { title: string; date: string }[] {
  const rows = [
    ...Object.keys(weeklyDone).filter((k) => weeklyDone[k]).map((w) => ({ title: 'Weekly review', date: addDays(w, 6) })),
    ...scoredMonths.map((m) => ({ title: 'Monthly scoring', date: nextMonthly(`${m}-01`) })),
    ...quarters.map((q) => { const y = Number(q.slice(0, 4)), n = Number(q.slice(-1)); return { title: 'Quarterly review', date: lastSundayOf(y, n * 3 - 1) } }),
  ]
  return rows.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6)
}

export const isMonthKey = (k: string) => /^\d{4}-\d{2}$/.test(k) && k === monthKey(`${k}-01`)
