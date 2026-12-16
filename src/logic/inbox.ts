/** Inbox rules: capture, sort into task or note, mark done, delete, undo. Pure. */
import type { Item } from './types'

export function canSave(text: string): boolean {
  return text.trim().length > 0
}

export function capture(items: Item[], text: string, id: string, nowIso: string): Item[] {
  if (!canSave(text)) return items
  return [{ id, title: text.trim(), note: '', kind: 'inbox', createdAt: nowIso, updatedAt: nowIso }, ...items]
}

export function remove(items: Item[], id: string): Item[] {
  return items.filter((i) => i.id !== id)
}

export function sortInto(items: Item[], id: string, kind: 'task' | 'note', nowIso: string): Item[] {
  return items.map((i) => (i.id === id ? { ...i, kind, updatedAt: nowIso } : i))
}

export function setNote(items: Item[], id: string, note: string, nowIso: string): Item[] {
  return items.map((i) => (i.id === id ? { ...i, note, updatedAt: nowIso } : i))
}

/** Items of one view, newest first. */
export function view(items: Item[], kind: Item['kind']): Item[] {
  return items.filter((i) => i.kind === kind).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Copy for each view: hint under a list, and the empty-state line. */
export const VIEW_COPY: Record<Item['kind'], { label: string; hint: string; empty: string }> = {
  inbox: { label: 'Inbox', hint: 'No need to sort now. Your evening check-in will ask about each one.', empty: 'Nothing here yet. Capture anything, anytime.' },
  task: { label: 'Tasks', hint: 'Tasks you sorted from the inbox, grouped under their project or domain.', empty: 'No task yet' },
  // Empty-state text for Notes is not in the approved design: pending confirmation.
  note: { label: 'Notes', hint: 'Notes stay here until you need them.', empty: 'No notes yet.' },
}
