/** Projects: at most three active, one outcome and one next action each. Pure. */
import type { Project, ProjectStatus } from './types'
import type { DomainId } from './catalog'

export const MAX_ACTIVE = 3

export const activeCount = (ps: Project[]) => ps.filter((p) => p.status === 'active').length
export const hasRoom = (ps: Project[]) => activeCount(ps) < MAX_ACTIVE

export function limitLine(ps: Project[]): string {
  const n = activeCount(ps)
  return n >= MAX_ACTIVE ? `${n} of 3 active · finish or pause one to add` : `${n} of 3 active · room for one more`
}

export function canCreate(name: string, next: string): boolean {
  return name.trim() !== '' && next.trim() !== ''
}

export function create(ps: Project[], f: { id: string; title: string; outcome: string; next: string; domain: DomainId | null; today: string }): Project[] {
  if (!canCreate(f.title, f.next) || !hasRoom(ps)) return ps
  return [...ps, { id: f.id, title: f.title.trim(), outcome: f.outcome.trim(), next: f.next.trim(), domain: f.domain, status: 'active', startedAt: f.today, finishedAt: null, log: [] }]
}

/** Moving a project to Active is refused when three are already active. */
export function setStatus(ps: Project[], id: string, status: ProjectStatus, today: string): Project[] {
  const p = ps.find((x) => x.id === id)
  if (!p) return ps
  if (status === 'active' && p.status !== 'active' && !hasRoom(ps)) return ps
  return ps.map((x) => (x.id === id ? { ...x, status, finishedAt: status === 'done' ? today : null } : x))
}

/** Finish the next action: it goes to the log; the new next action is set afterwards. */
export function finishNext(ps: Project[], id: string, today: string): Project[] {
  return ps.map((x) => (x.id === id && x.next ? { ...x, log: [...x.log, { text: x.next, date: today }], next: '' } : x))
}

export function setNext(ps: Project[], id: string, next: string): Project[] {
  const t = next.trim()
  return t ? ps.map((x) => (x.id === id ? { ...x, next: t } : x)) : ps
}

export const byStatus = (ps: Project[], s: ProjectStatus) => ps.filter((p) => p.status === s)
export const STATUS_LABEL: Record<ProjectStatus, string> = { active: 'Active', paused: 'Paused', done: 'Done' }
