/** People and contact rhythm. Pure; dates are YYYY-MM-DD strings, `today` is passed in. */
import type { Person } from './types'
import { RHYTHMS } from './catalog'

const DAY = 86_400_000
const parse = (d: string) => new Date(`${d}T12:00:00`)
export const daysBetween = (from: string, to: string) => Math.round((parse(to).getTime() - parse(from).getTime()) / DAY)
export const rhythmDays = (label: string) => RHYTHMS.find((r) => r.label === label)?.days ?? 30

/** Due when never contacted, or when the rhythm’s days have passed. */
export function isDue(p: Person, today: string): boolean {
  if (!p.lastContact) return true
  return daysBetween(p.lastContact, today) >= rhythmDays(p.rhythm)
}

/** Second line under a name: rhythm, then the last contact in words. */
export function metaLine(p: Person, today: string): string {
  if (!p.lastContact) return `${p.rhythm} · not contacted yet`
  const d = daysBetween(p.lastContact, today)
  const when = d === 0 ? 'contacted today' : d === rhythmDays(p.rhythm) ? 'due today' : d < 14 ? `last contact ${d} day${d === 1 ? '' : 's'} ago` : `last contact ${Math.round(d / 7)} weeks ago`
  return `${p.rhythm} · ${when}`
}

export function lastContactLabel(p: Person, today: string): string {
  if (!p.lastContact) return 'Not yet'
  const d = daysBetween(p.lastContact, today)
  if (d === 0) return 'Today'
  return d < 14 ? `${d} day${d === 1 ? '' : 's'} ago` : `${Math.round(d / 7)} weeks ago`
}

export const initials = (name: string) => name.trim().charAt(0).toUpperCase()

export function markContacted(ps: Person[], id: string, today: string): Person[] {
  return ps.map((p) => (p.id === id ? { ...p, lastContact: today } : p))
}

/** Due first (longest overdue first), then the rest by name. */
export function split(ps: Person[], today: string) {
  const due = ps.filter((p) => isDue(p, today)).sort((a, b) => (a.lastContact ?? '').localeCompare(b.lastContact ?? ''))
  const ok = ps.filter((p) => !isDue(p, today)).sort((a, b) => a.name.localeCompare(b.name))
  return { due, ok }
}

/** People contacted within the week starting `weekStart` (for the Relationships metric). */
export const contactedSince = (ps: Person[], weekStart: string) => ps.filter((p) => p.lastContact && p.lastContact >= weekStart).length
