/** Evening check-in and the missed-day rule. Pure. */
import type { EveningLog } from './types'
import { addDays } from './calendar'

export const emptyLog = (): EveningLog => ({ sleepH: null, mood: null, firstAction: null, done: false })

export const SLEEP_MIN = 0, SLEEP_MAX = 14, SLEEP_STEP = 0.5
export const clampSleep = (h: number) => Math.min(SLEEP_MAX, Math.max(SLEEP_MIN, Math.round(h / SLEEP_STEP) * SLEEP_STEP))
export const sleepLabel = (h: number) => `${Math.floor(h)} h${h % 1 ? ' 30 min' : ''}`

/** The last sleep value logged before `today`, used as the default (“Your last entry was 7 h”). */
export function lastSleep(logs: Record<string, EveningLog>, today: string): number | null {
  const keys = Object.keys(logs).filter((k) => k < today && logs[k].sleepH !== null).sort()
  return keys.length ? logs[keys[keys.length - 1]].sleepH : null
}

/** Last night’s named first action, offered as outcome 1 in the morning. */
export const firstActionFromYesterday = (logs: Record<string, EveningLog>, today: string) => logs[addDays(today, -1)]?.firstAction ?? null

/**
 * Missed day: the Floor is suggested after one missed day. True when the app has an earlier
 * evening check-in on record and yesterday has none; never true on the first days of use.
 */
export function missedYesterday(logs: Record<string, EveningLog>, today: string): boolean {
  const done = Object.keys(logs).filter((k) => logs[k].done && k < today)
  if (done.length === 0) return false
  return !logs[addDays(today, -1)]?.done
}

/** Inbox clearing over 10 items offers to leave the rest for the weekly review. */
export const MANY_ITEMS = 10

const NAMES: Record<string, [string, string]> = { task: ['task', 'tasks'], note: ['note', 'notes'], project: ['new project', 'new projects'], done: ['done', 'done'], deleted: ['deleted', 'deleted'], later: ['left for later', 'left for later'] }
export function tallyLine(t: Record<string, number>): string {
  return Object.keys(NAMES).filter((k) => t[k]).map((k) => `${t[k]} ${NAMES[k][t[k] === 1 ? 0 : 1]}`).join(' · ') || 'Nothing changed.'
}
