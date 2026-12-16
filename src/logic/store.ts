/**
 * App state, kept on this device (localStorage) as approved for v1.
 * Actions only wire the pure rules in this folder to persistent state; no UI here.
 */
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { BudgetPart, Charter, DayPlan, EveningLog, FloorKey, Item, Meal, OwnRule, Person, Project, ProjectStatus, ThemePref, Transaction, WeeklyMetrics } from './types'
import type { DomainId } from './catalog'
import { DEFAULT_CALENDAR_MAP } from './catalog'
import * as inbox from './inbox'
import * as projects from './projects'
import * as people from './people'
import { toOutcomes, toggleDone } from './outcomes'
import { emptyFloor, toggleFloor } from './floor'
import { emptyLog, clampSleep } from './evening'
import { parseWholeKr } from './money'
import { dayKey } from './time'
import { canDismissOnAction, type ToastState } from './toast'

/** localStorage can throw (private mode, sandboxed pages): fall back to memory so the app still works. */
const memory = new Map<string, string>()
const safeStorage = {
  getItem: (k: string) => { try { return localStorage.getItem(k) } catch { return memory.get(k) ?? null } },
  setItem: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { memory.set(k, v) } },
  removeItem: (k: string) => { try { localStorage.removeItem(k) } catch { memory.delete(k) } },
}

export const newId = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`)
const nowIso = () => new Date().toISOString()
export const today = () => dayKey(new Date())
const freshDay = (date: string): DayPlan => ({ date, outcomes: [], floor: emptyFloor() })
export const emptyMetrics = (): WeeklyMetrics => ({ mind: null, work: null, play: null, meaning: null, savedPct: null, contacted: null, overdue: null })
const emptyCharter = (): Charter => ({ theme: '', statement: '', values: ['', '', '', '', ''], nos: ['', '', ''] })

export interface Data {
  themePref: ThemePref
  items: Item[]
  day: DayPlan
  floorTipSeen: boolean
  dashTipSeen: boolean
  captureDraft: string
  onboarded: boolean
  wake: string
  projects: Project[]
  people: Person[]
  txs: Transaction[]
  income: string
  goodIncome: number
  meals: Record<string, Partial<Record<Meal, string>>>
  ideas: string[]
  evening: Record<string, EveningLog>
  missedDismissed: string | null
  rulesOff: Record<string, boolean>
  ownRules: OwnRule[]
  charter: Charter
  planStart: string
  planDone: Record<string, boolean>
  remindersOff: Record<string, boolean>
  calendarMap: Partial<Record<DomainId, string>>
  calendarConnected: boolean
  calendarSyncedAt: string | null
  weekly: Record<string, WeeklyMetrics>
  weeklyDone: Record<string, boolean>
  scores: Record<string, Partial<Record<DomainId, number>>>
  focus: DomainId | null
  quarterOutcomes: string[]
  quarterly: Record<string, { look: Record<string, string>; focus: DomainId; outcomes: string[]; stop: string[] }>
  year: Record<string, { well: string; leave: string; keep: Record<string, string>; theme: string }>
  demoSeeded: boolean
}

interface Actions {
  setThemePref: (p: ThemePref) => void
  ensureToday: (now: Date) => void
  setOutcomes: (titles: string[]) => void
  toggleOutcome: (id: string) => void
  toggleFloorItem: (key: FloorKey) => void
  dismissFloorTip: () => void
  dismissDashTip: () => void
  setCaptureDraft: (text: string) => void
  captureItem: (text: string) => void
  undoCapture: (itemId: string) => void
  sortItem: (id: string, kind: 'task' | 'note') => void
  removeItem: (id: string) => void
  setItemNote: (id: string, note: string) => void
  dismissToast: () => void
  noteUserAction: () => void
  finishOnboarding: (f: { wake: string; connected: boolean; remindersOff: Record<string, boolean>; theme: ThemePref }) => void
  // projects
  createProject: (f: { title: string; outcome: string; next: string; domain: DomainId | null }) => string | null
  setProjectStatus: (id: string, s: ProjectStatus) => void
  finishNext: (id: string) => void
  setNext: (id: string, next: string) => void
  // people
  addPerson: (f: { name: string; rhythm: string; lastContact: string; note: string }) => void
  markContacted: (id: string) => void
  // money
  setIncome: (text: string) => void
  addTx: (t: { amount: number; what: string; part: BudgetPart; kind: 'spent' | 'received'; date: string }) => void
  // food
  setMeal: (date: string, meal: Meal, text: string) => void
  addIdea: (text: string) => void
  // evening
  setEvening: (date: string, patch: Partial<EveningLog>) => void
  dismissMissed: () => void
  // rules, charter, plan, settings
  toggleRule: (id: string) => void
  addOwnRule: (r: Omit<OwnRule, 'id'>) => void
  saveCharter: (c: Charter) => void
  togglePlanStep: (key: string) => void
  toggleReminder: (id: string) => void
  setCalendarColour: (d: DomainId, colour: string) => void
  setCalendarConnected: (v: boolean) => void
  setCalendarSynced: (at: string) => void
  deleteAll: () => void
  // reviews
  setWeekly: (week: string, m: Partial<WeeklyMetrics>) => void
  finishWeekly: (week: string) => void
  setScore: (month: string, d: DomainId, n: number) => void
  saveQuarter: (q: string, v: { look: Record<string, string>; focus: DomainId; outcomes: string[]; stop: string[] }) => void
  saveYear: (y: string, v: { well: string; leave: string; keep: Record<string, string>; theme: string }) => void
  loadDemo: (d: Partial<Data>) => void
}

const initial = (): Data => ({
  themePref: 'system', items: [], day: freshDay(today()), floorTipSeen: false, dashTipSeen: false, captureDraft: '', onboarded: false, wake: '07:00',
  projects: [], people: [], txs: [], income: '', goodIncome: 0, meals: {}, ideas: [], evening: {}, missedDismissed: null,
  rulesOff: {}, ownRules: [], charter: emptyCharter(), planStart: today(), planDone: {}, remindersOff: {}, calendarMap: { ...DEFAULT_CALENDAR_MAP }, calendarConnected: false, calendarSyncedAt: null,
  weekly: {}, weeklyDone: {}, scores: {}, focus: null, quarterOutcomes: [], quarterly: {}, year: {}, demoSeeded: false,
})

export const useStore = create<Data & Actions & { toast: ToastState | null }>()(
  persist(
    (set, get) => ({
      ...initial(),
      toast: null,

      setThemePref: (themePref) => set({ themePref }),
      ensureToday: (now) => { const key = dayKey(now); if (get().day.date !== key) set({ day: freshDay(key) }) },
      setOutcomes: (titles) => set((s) => ({ day: { ...s.day, outcomes: toOutcomes(titles, s.day.outcomes, newId) } })),
      toggleOutcome: (id) => set((s) => ({ day: { ...s.day, outcomes: toggleDone(s.day.outcomes, id) } })),
      toggleFloorItem: (key) => set((s) => ({ day: { ...s.day, floor: toggleFloor(s.day.floor, key) } })),
      dismissFloorTip: () => set({ floorTipSeen: true }),
      dismissDashTip: () => set({ dashTipSeen: true }),
      setCaptureDraft: (captureDraft) => set({ captureDraft }),
      captureItem: (text) => {
        if (!inbox.canSave(text)) return
        const id = newId()
        set((s) => ({ items: inbox.capture(s.items, text, id, nowIso()), captureDraft: '', toast: { id: Date.now(), text: 'In your inbox', action: { label: 'Undo', kind: 'undo-capture', itemId: id }, shownAt: Date.now() } }))
      },
      undoCapture: (itemId) => set((s) => ({ items: inbox.remove(s.items, itemId), toast: null })),
      sortItem: (id, kind) => set((s) => ({ items: inbox.sortInto(s.items, id, kind, nowIso()) })),
      removeItem: (id) => set((s) => ({ items: inbox.remove(s.items, id) })),
      setItemNote: (id, note) => set((s) => ({ items: inbox.setNote(s.items, id, note, nowIso()) })),
      dismissToast: () => set({ toast: null }),
      noteUserAction: () => { if (canDismissOnAction(get().toast, Date.now())) set({ toast: null }) },
      finishOnboarding: ({ wake, connected, remindersOff, theme }) => set((s) => ({ onboarded: true, wake, calendarConnected: connected, remindersOff, themePref: theme, planStart: today(), planDone: { ...s.planDone, '0-0': !!wake, '0-1': connected } })),

      createProject: (f) => {
        const id = newId()
        const before = get().projects
        const after = projects.create(before, { id, ...f, today: today() })
        if (after === before) return null
        set({ projects: after })
        return id
      },
      setProjectStatus: (id, st) => set((s) => ({ projects: projects.setStatus(s.projects, id, st, today()) })),
      finishNext: (id) => set((s) => ({ projects: projects.finishNext(s.projects, id, today()) })),
      setNext: (id, next) => set((s) => ({ projects: projects.setNext(s.projects, id, next) })),

      addPerson: (f) => { if (f.name.trim()) set((s) => ({ people: [...s.people, { id: newId(), name: f.name.trim(), rhythm: f.rhythm, lastContact: f.lastContact || null, note: f.note.trim() }] })) },
      markContacted: (id) => set((s) => ({ people: people.markContacted(s.people, id, today()) })),

      setIncome: (text) => { const n = parseWholeKr(text); set(n === null ? { income: text } : { income: text, goodIncome: n }) },
      addTx: (t) => set((s) => ({ txs: [...s.txs, { id: newId(), ...t, what: t.what.trim() }] })),

      setMeal: (date, meal, text) => set((s) => ({ meals: { ...s.meals, [date]: { ...s.meals[date], [meal]: text.trim() } } })),
      addIdea: (text) => { const t = text.trim(); if (t) set((s) => (s.ideas.includes(t) ? s : { ideas: [...s.ideas, t] })) },

      setEvening: (date, patch) => set((s) => {
        const cur = s.evening[date] ?? emptyLog()
        const next = { ...cur, ...patch }
        if (patch.sleepH !== undefined && patch.sleepH !== null) next.sleepH = clampSleep(patch.sleepH)
        return { evening: { ...s.evening, [date]: next } }
      }),
      dismissMissed: () => set({ missedDismissed: today() }),

      toggleRule: (id) => set((s) => ({ rulesOff: { ...s.rulesOff, [id]: !s.rulesOff[id] } })),
      addOwnRule: (r) => { if (r.title.trim()) set((s) => ({ ownRules: [...s.ownRules, { ...r, id: newId(), title: r.title.trim(), why: r.why.trim() }] })) },
      saveCharter: (charter) => set({ charter }),
      togglePlanStep: (key) => set((s) => ({ planDone: { ...s.planDone, [key]: !s.planDone[key] } })),
      toggleReminder: (id) => set((s) => ({ remindersOff: { ...s.remindersOff, [id]: !s.remindersOff[id] } })),
      setCalendarColour: (d, colour) => set((s) => ({ calendarMap: { ...s.calendarMap, [d]: colour } })),
      setCalendarConnected: (calendarConnected) => set(calendarConnected ? { calendarConnected } : { calendarConnected, calendarSyncedAt: null }),
      setCalendarSynced: (calendarSyncedAt) => set({ calendarSyncedAt }),
      deleteAll: () => set({ ...initial(), onboarded: false }),

      setWeekly: (week, m) => set((s) => ({ weekly: { ...s.weekly, [week]: { ...(s.weekly[week] ?? emptyMetrics()), ...m } } })),
      finishWeekly: (week) => set((s) => ({ weeklyDone: { ...s.weeklyDone, [week]: true } })),
      setScore: (month, d, n) => set((s) => ({ scores: { ...s.scores, [month]: { ...s.scores[month], [d]: n } } })),
      saveQuarter: (q, v) => set((s) => ({ quarterly: { ...s.quarterly, [q]: v }, focus: v.focus, quarterOutcomes: v.outcomes.filter((o) => o.trim()) })),
      saveYear: (y, v) => set((s) => ({ year: { ...s.year, [y]: v }, charter: v.theme.trim() ? { ...s.charter, theme: v.theme.trim() } : s.charter })),
      loadDemo: (d) => set({ ...d, demoSeeded: true }),
    }),
    {
      name: 'human-os-v1',
      version: 3,
      storage: createJSONStorage(() => safeStorage),
      // Keep milestone-1 data: fill in the new fields, leave existing ones as they are.
      migrate: (old) => ({ ...initial(), ...(old as object) }) as Data & Actions & { toast: ToastState | null },
      partialize: (s) => { const { toast: _t, ...rest } = s; return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== 'function')) as unknown as Data },
    },
  ),
)
