/** Data model for milestone 1. Pure types, no UI. */

export type ThemePref = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

/** Something captured into the inbox, or already sorted into a task or a note. */
export interface Item {
  id: string
  title: string
  note: string
  kind: 'inbox' | 'task' | 'note'
  createdAt: string // ISO timestamp
  updatedAt: string // ISO timestamp
}

/** One of up to three outcomes for a given day. */
export interface Outcome {
  id: string
  title: string
  done: boolean
}

export interface DayPlan {
  date: string // YYYY-MM-DD (local)
  outcomes: Outcome[]
  floor: Record<FloorKey, boolean>
}

export type FloorKey = 'wake' | 'walk' | 'meal' | 'capture'

import type { DomainId } from './catalog'

export type ProjectStatus = 'active' | 'paused' | 'done'
export interface Project {
  id: string
  title: string
  outcome: string
  next: string
  domain: DomainId | null
  status: ProjectStatus
  startedAt: string // YYYY-MM-DD
  finishedAt: string | null
  log: { text: string; date: string }[] // finished next actions, oldest first
}

export interface Person {
  id: string
  name: string
  rhythm: string // label from RHYTHMS
  lastContact: string | null // YYYY-MM-DD
  note: string
}

export type BudgetPart = 'Needs' | 'Wants' | 'Savings'
export interface Transaction {
  id: string
  date: string // YYYY-MM-DD
  what: string
  part: BudgetPart
  kind: 'spent' | 'received'
  amount: number // whole kroner
}

export type Meal = 'breakfast' | 'lunch' | 'dinner'

export interface EveningLog {
  sleepH: number | null
  mood: number | null // 1–5
  firstAction: string | null
  done: boolean
}

export interface OwnRule {
  id: string
  title: string
  why: string
  when: string
  review: boolean
}

export interface Charter {
  theme: string
  statement: string
  values: string[] // five
  nos: string[]
}

export interface WeeklyMetrics {
  mind: number | null
  work: number | null
  play: number | null
  meaning: number | null
  savedPct: number | null
  contacted: number | null
  overdue: number | null
}
