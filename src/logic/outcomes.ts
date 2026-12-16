/** Outcome rules: at most three a day, no duplicates, done stays visible. Pure. */
import type { Outcome } from './types'

export const MAX_OUTCOMES = 3

export const isFull = (picked: string[]) => picked.length >= MAX_OUTCOMES

/** Add or remove a title in the picker; adding is ignored when full or already there. */
export function togglePick(picked: string[], title: string): string[] {
  if (picked.includes(title)) return picked.filter((t) => t !== title)
  if (isFull(picked)) return picked
  return [...picked, title]
}

/** Add a typed outcome. Returns the list unchanged when empty, duplicate or full. */
export function addOwn(picked: string[], text: string): string[] {
  const t = text.trim()
  if (!t || picked.includes(t) || isFull(picked)) return picked
  return [...picked, t]
}

/** Turn the picker’s titles into the day’s outcomes, keeping the done state of ones already set. */
export function toOutcomes(titles: string[], existing: Outcome[], makeId: () => string): Outcome[] {
  return titles.map((title) => existing.find((o) => o.title === title) ?? { id: makeId(), title, done: false })
}

export function toggleDone(outcomes: Outcome[], id: string): Outcome[] {
  return outcomes.map((o) => (o.id === id ? { ...o, done: !o.done } : o))
}

/** Caption under Today’s outcomes, from the copy deck. */
export function outcomesCaption(outcomes: Outcome[]): string | null {
  if (outcomes.length > 0 && outcomes.every((o) => o.done)) return outcomes.length === MAX_OUTCOMES ? 'All three done.' : null
  if (outcomes.length > 0 && outcomes.length < MAX_OUTCOMES) return 'One is enough today.'
  return null
}
