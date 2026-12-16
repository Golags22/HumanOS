/**
 * React hooks that turn state and rules into ready-to-show values for the screens.
 * Screens import from here and from ./store; they hold no rules of their own.
 */
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { useStore } from './store'
import { resolveTheme, toggleLabel, toggledPref } from './theme'
import { greeting, longDate, isAfterNoon, capturedLabel, editedLabel } from './time'
import { outcomesCaption, isFull, MAX_OUTCOMES } from './outcomes'
import { view, VIEW_COPY } from './inbox'
import type { Item } from './types'
import { firstActionFromYesterday } from './evening'
import { dayKey } from './time'

/** Current time, refreshed every 30 s so greetings and labels stay right. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(t)
  }, [])
  return now
}

const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)')
function useSystemDark(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const q = darkQuery()
      q.addEventListener('change', cb)
      return () => q.removeEventListener('change', cb)
    },
    () => darkQuery().matches,
  )
}

/** Applies the theme to <html> and gives the toggle what it needs. */
export function useTheme() {
  const pref = useStore((s) => s.themePref)
  const setPref = useStore((s) => s.setThemePref)
  const systemDark = useSystemDark()
  const resolved = resolveTheme(pref, systemDark)
  useEffect(() => {
    document.documentElement.dataset.theme = resolved
  }, [resolved])
  return { resolved, label: toggleLabel(resolved), word: resolved === 'dark' ? 'Light mode' : 'Dark mode', toggle: () => setPref(toggledPref(pref, systemDark)) }
}

/** Rolls the day over at midnight: new outcomes, Floor unticked. */
export function useDayRollover(now: Date) {
  const ensureToday = useStore((s) => s.ensureToday)
  useEffect(() => ensureToday(now), [now, ensureToday])
}

/** Everything the Today screen shows. */
export function useToday(now: Date) {
  const day = useStore((s) => s.day)
  const tipSeen = useStore((s) => s.floorTipSeen)
  return {
    greeting: greeting(now),
    date: longDate(now),
    outcomes: day.outcomes,
    hasOutcomes: day.outcomes.length > 0,
    caption: outcomesCaption(day.outcomes),
    floor: day.floor,
    showFloorTip: !tipSeen,
    showMorningCard: day.outcomes.length === 0,
  }
}

/** The outcome picker’s state: picked titles, typed text, suggestions from tasks. */
export function useOutcomePicker(now: Date) {
  const existing = useStore((s) => s.day.outcomes)
  const items = useStore((s) => s.items)
  const logs = useStore((s) => s.evening)
  const projects = useStore((s) => s.projects)
  const first = firstActionFromYesterday(logs, dayKey(now))
  const [picked, setPicked] = useState<string[]>(() => (existing.length ? existing.map((o) => o.title) : first ? [first] : []))
  const [own, setOwn] = useState('')
  const tasks = useMemo(() => view(items, 'task').map((t) => t.title), [items])
  return {
    picked,
    setPicked,
    own,
    setOwn,
    full: isFull(picked),
    countLabel: `${picked.length} of ${MAX_OUTCOMES}`,
    // Groups with nothing in them are left out.
    suggestionGroups: [
      { title: 'Your first action from last night', items: first ? [first] : [] },
      { title: 'Project next actions', items: projects.filter((p) => p.status === 'active' && p.next).map((p) => p.next) },
      { title: 'Tasks', items: tasks },
    ].filter((g) => g.items.length > 0),
    question: isAfterNoon(now) ? 'What matters for the rest of today? One is enough.' : 'What would make today count? One is enough.',
  }
}

export type InboxView = Item['kind']

/** Rows for one Inbox view, with labels already worded. */
export function useInboxView(kind: InboxView, now: Date) {
  const items = useStore((s) => s.items)
  const rows = useMemo(
    () => view(items, kind).map((i) => ({ id: i.id, title: i.title, meta: kind === 'note' ? editedLabel(i.updatedAt) : kind === 'inbox' ? capturedLabel(i.createdAt, now) : '' })),
    [items, kind, now],
  )
  return { rows, copy: VIEW_COPY[kind] }
}

export function useItem(id: string | undefined, now: Date) {
  const item = useStore((s) => s.items.find((i) => i.id === id))
  return item ? { item, captured: `Captured ${capturedLabel(item.createdAt, now).replace(/^Today/, 'today').replace(/^Yesterday/, 'yesterday')}` } : null
}
