/** 30-day install plan: one layer a week, from the day you start. Pure. */
import { INSTALL_WEEKS } from './catalog'
import { addDays, daysBetween } from './planDates'
import { shortDay } from './calendar'

export function currentWeek(start: string, today: string): number {
  return Math.min(4, Math.max(1, Math.floor(daysBetween(start, today) / 7) + 1))
}

export function planView(start: string, today: string, done: Record<string, boolean>) {
  const week = currentWeek(start, today)
  let total = 0, count = 0
  const weeks = INSTALL_WEEKS.map((w, wi) => {
    const open = wi + 1 <= week && w.steps.length > 0
    const items = w.steps.map((t, ii) => ({ key: `${wi}-${ii}`, text: t, done: !!done[`${wi}-${ii}`] }))
    total += Math.max(w.steps.length, 4)
    if (open) count += items.filter((i) => i.done).length
    const allDone = open && items.every((i) => i.done)
    const status = !open ? `Opens ${shortDay(addDays(start, wi * 7))}` : allDone ? 'Done' : wi + 1 === week ? 'This week' : 'In progress'
    return { title: w.title, open, items: open ? items : [], status, allDone }
  })
  return { week, weeks, count, total, label: `${count} of ${total} steps done`, pct: Math.round((count / total) * 100) }
}
