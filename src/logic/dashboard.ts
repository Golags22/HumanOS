/** Dashboard values: each domain’s weekly metric against target, status words, radar geometry. Pure. */
import { DOMAINS, type DomainId } from './catalog'
import type { WeeklyMetrics } from './types'

export interface DomainWeek { id: DomainId; value: number | null }

/** The metric line as written on a tile. */
export function metricLine(id: DomainId, v: number): string {
  switch (id) {
    case 'body': return `${v} of 7 nights 7h+`
    case 'mind': return `${v} h learning`
    case 'work': return `${v} h deep work`
    case 'money': return `${v}% saved`
    case 'relationships': return `${v} ${v === 1 ? 'person' : 'people'} contacted`
    case 'home': return `${v} overdue admin item${v === 1 ? '' : 's'}`
    case 'play': return `${v} h rest`
    case 'meaning': return `${v} h on charter`
  }
}
export function targetLine(id: DomainId): string {
  const d = DOMAINS.find((x) => x.id === id)!
  return { body: 'Target 5 nights', mind: 'Target 3 h', work: 'Target 10 h', money: 'Target 20%', relationships: 'Target 3', home: 'Target 0', play: 'Target 6 h', meaning: 'Target 5 h' }[d.id]
}
/** Home counts down (target 0); every other domain counts up. */
export const onTarget = (id: DomainId, v: number) => (id === 'home' ? v <= 0 : v >= DOMAINS.find((d) => d.id === id)!.target)

/** Week values from their sources: sleep logs, people, money, and the weekly review’s manual entries. */
export function weekValues(src: { sleepNights: number | null; contacted: number | null; savedPct: number | null; manual: WeeklyMetrics | undefined }): Record<DomainId, number | null> {
  const m = src.manual
  return { body: src.sleepNights, mind: m?.mind ?? null, work: m?.work ?? null, money: src.savedPct, relationships: src.contacted, home: m?.overdue ?? null, play: m?.play ?? null, meaning: m?.meaning ?? null }
}

/** Radar: points for scores 1–5 on eight axes, starting at the top, clockwise. */
export function radarPoint(k: number, r: number, cx: number, cy: number): [number, number] {
  const a = -Math.PI / 2 + (k * Math.PI) / 4
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
}
