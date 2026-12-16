/**
 * Things that run while Human OS is open: reminders and calendar sync. Glue between the store,
 * the pure rules and browser APIs; no UI.
 */
import { useEffect } from 'react'
import { useStore } from './store'
import { REMINDERS } from './catalog'
import { nextFire, reminderText, stillUseful } from './reminders'
import { hoursByDomain } from './calendarHours'
import { authorize, calendarAvailable, fetchEvents, hasToken } from './google'
import { addDays, parseDay, weekStart } from './calendar'
import { dayKey } from './time'

/* ---------- Notifications ---------- */

export type NotifyState = 'unsupported' | 'default' | 'granted' | 'denied'
export const notifyState = (): NotifyState => ('Notification' in window ? Notification.permission : 'unsupported')

/** Ask once, from a click. Resolves to the new state. */
export async function askToNotify(): Promise<NotifyState> {
  if (!('Notification' in window)) return 'unsupported'
  if (Notification.permission !== 'default') return Notification.permission
  return Notification.requestPermission()
}

async function show(title: string, body: string, tag: string) {
  const opts: NotificationOptions = { body, tag, icon: './pwa-192.png', badge: './pwa-192.png' }
  try {
    const reg = await navigator.serviceWorker?.getRegistration()
    if (reg) return void (await reg.showNotification(title, opts))
  } catch { /* fall through */ }
  try { new Notification(title, opts) } catch { /* not allowed here */ }
}

/** Schedules every reminder that is switched on, re-planning whenever settings change. */
export function useReminders() {
  const off = useStore((s) => s.remindersOff)
  const onboarded = useStore((s) => s.onboarded)
  useEffect(() => {
    if (!onboarded || notifyState() !== 'granted') return
    const timers: number[] = []
    const plan = (id: (typeof REMINDERS)[number]['id'], time: string) => {
      const wait = nextFire(id, time, new Date()).getTime() - Date.now()
      timers.push(window.setTimeout(() => {
        const s = useStore.getState()
        const today = dayKey(new Date())
        const useful = stillUseful(id, {
          pickedToday: s.day.date === today && s.day.outcomes.length > 0,
          eveningDoneToday: !!s.evening[today]?.done,
          weeklyDoneThisWeek: !!s.weeklyDone[weekStart(today)],
        })
        if (useful && !s.remindersOff[id]) { const t = reminderText(id); void show(t.title, t.body, `human-os-${id}`) }
        plan(id, time)
      }, Math.min(wait, 2_147_000_000)))
    }
    for (const r of REMINDERS) if (!off[r.id]) plan(r.id, r.time)
    return () => timers.forEach(clearTimeout)
  }, [off, onboarded])
}

/* ---------- Google Calendar ---------- */

/** Pulls this week’s and last week’s hours into the weekly metrics. */
export async function syncCalendar(): Promise<void> {
  const s = useStore.getState()
  const wk = weekStart(dayKey(new Date()))
  const from = parseDay(addDays(wk, -7))
  const to = parseDay(addDays(wk, 7))
  const events = await fetchEvents(from, to)
  for (const start of [addDays(wk, -7), wk]) {
    const h = hoursByDomain(events, s.calendarMap, parseDay(start), parseDay(addDays(start, 7)))
    s.setWeekly(start, h)
  }
  s.setCalendarSynced(new Date().toISOString())
}

/** Connect from a click: asks Google, then syncs. Throws with a short reason on failure. */
export async function connectCalendar(): Promise<void> {
  await authorize('consent')
  useStore.getState().setCalendarConnected(true)
  await syncCalendar()
}

/** Sync now from a click, asking Google again only if the hour-long access has run out. */
export async function syncNow(): Promise<void> {
  if (!hasToken()) await authorize('')
  await syncCalendar()
}

/** While open: re-sync every 30 minutes and when the window regains focus, if access is still valid. */
export function useCalendarSync() {
  const connected = useStore((s) => s.calendarConnected)
  const map = useStore((s) => s.calendarMap)
  useEffect(() => {
    if (!connected || !calendarAvailable()) return
    const run = () => { if (hasToken()) syncCalendar().catch(() => {}) }
    run()
    const t = window.setInterval(run, 30 * 60_000)
    window.addEventListener('focus', run)
    return () => { clearInterval(t); window.removeEventListener('focus', run) }
  }, [connected, map])
}
