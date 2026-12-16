/** Turns Google Calendar events into hours per domain, by event colour. Pure; no network. */
import type { DomainId } from './catalog'

/** Google Calendar event colour ids (colorId) and their names in the Google UI. */
export const GOOGLE_COLOUR_IDS: Record<string, string> = {
  '1': 'Lavender', '2': 'Sage', '3': 'Grape', '4': 'Flamingo', '5': 'Banana', '6': 'Tangerine',
  '7': 'Peacock', '8': 'Graphite', '9': 'Blueberry', '10': 'Basil', '11': 'Tomato',
}

export interface CalEvent {
  colorId?: string
  status?: string
  start?: { dateTime?: string; date?: string }
  end?: { dateTime?: string; date?: string }
}

export type HourDomain = 'mind' | 'work' | 'play' | 'meaning'
export const HOUR_DOMAINS: HourDomain[] = ['mind', 'work', 'play', 'meaning']

/**
 * Hours per hour-based domain between `from` and `to`. Only timed events with their own colour
 * count; all-day events and cancelled ones are skipped. Each event is clipped to the range, and
 * totals are rounded to the nearest half hour.
 */
export function hoursByDomain(events: CalEvent[], map: Partial<Record<DomainId, string>>, from: Date, to: Date): Record<HourDomain, number> {
  const out: Record<HourDomain, number> = { mind: 0, work: 0, play: 0, meaning: 0 }
  for (const e of events) {
    if (e.status === 'cancelled' || !e.colorId || !e.start?.dateTime || !e.end?.dateTime) continue
    const name = GOOGLE_COLOUR_IDS[e.colorId]
    const d = HOUR_DOMAINS.find((k) => map[k] === name)
    if (!d) continue
    const s = Math.max(new Date(e.start.dateTime).getTime(), from.getTime())
    const t = Math.min(new Date(e.end.dateTime).getTime(), to.getTime())
    if (t > s) out[d] += (t - s) / 3_600_000
  }
  for (const k of HOUR_DOMAINS) out[k] = Math.round(out[k] * 2) / 2
  return out
}
