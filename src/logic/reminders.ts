/** When each reminder fires next, and whether it still has something to say. Pure; no browser APIs. */
import { REMINDERS } from './catalog'

export type ReminderId = (typeof REMINDERS)[number]['id']

/** The next moment a reminder is due, strictly after `now`. Weekly fires on Sundays. */
export function nextFire(id: ReminderId, time: string, now: Date): Date {
  const [h, m] = time.split(':').map(Number)
  const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0)
  if (id === 'weekly') {
    at.setDate(at.getDate() + ((7 - at.getDay()) % 7))
    if (at <= now) at.setDate(at.getDate() + 7)
    return at
  }
  if (at <= now) at.setDate(at.getDate() + 1)
  return at
}

/** Calm copy: no counts, no streaks, no mention of anything missed. */
export function reminderText(id: ReminderId): { title: string; body: string } {
  switch (id) {
    case 'morning': return { title: 'Good morning', body: 'Pick up to three outcomes for today. One is enough.' }
    case 'afternoon': return { title: 'Anything on your mind?', body: 'Capture it in a few words and let it go.' }
    case 'evening': return { title: 'Close your day', body: 'About two minutes: inbox, sleep, mood and tomorrow’s first action.' }
    case 'weekly': return { title: 'Weekly review is ready', body: 'About 60 minutes, whenever suits you today.' }
  }
}

/** Skip a reminder whose job is already done today. */
export function stillUseful(id: ReminderId, s: { pickedToday: boolean; eveningDoneToday: boolean; weeklyDoneThisWeek: boolean }): boolean {
  if (id === 'morning') return !s.pickedToday
  if (id === 'evening') return !s.eveningDoneToday
  if (id === 'weekly') return !s.weeklyDoneThisWeek
  return true
}
