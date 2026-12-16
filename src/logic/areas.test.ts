import { describe, expect, it } from 'vitest'
import * as P from './projects'
import * as Pe from './people'
import * as M from './money'
import * as E from './evening'
import * as D from './dashboard'
import { planView, currentWeek } from './plan'
import { weekStart, weekLabel, isoWeek, addDays, prevMonth } from './calendar'
import type { Project, Person } from './types'

const proj = (id: string, status: Project['status']): Project => ({ id, title: id, outcome: '', next: 'n', domain: null, status, startedAt: '2026-12-01', finishedAt: null, log: [] })

describe('projects', () => {
  it('caps active projects at three', () => {
    const ps = [proj('a', 'active'), proj('b', 'active'), proj('c', 'active'), proj('d', 'paused')]
    expect(P.hasRoom(ps)).toBe(false)
    expect(P.limitLine(ps)).toBe('3 of 3 active · finish or pause one to add')
    expect(P.create(ps, { id: 'e', title: 'x', outcome: '', next: 'y', domain: null, today: '2026-12-14' })).toBe(ps)
    expect(P.setStatus(ps, 'd', 'active', '2026-12-14')).toBe(ps)
    expect(P.limitLine(ps.slice(1))).toBe('2 of 3 active · room for one more')
  })
  it('logs a finished next action', () => {
    const [p] = P.finishNext([proj('a', 'active')], 'a', '2026-12-14')
    expect(p.log).toEqual([{ text: 'n', date: '2026-12-14' }])
    expect(p.next).toBe('')
    expect(P.canCreate('x', ' ')).toBe(false)
  })
})

describe('people', () => {
  const p = (lastContact: string | null, rhythm = 'Every week'): Person => ({ id: '1', name: 'Mum', rhythm, lastContact, note: '' })
  it('is due when the rhythm has passed or never contacted', () => {
    expect(Pe.isDue(p('2026-12-05'), '2026-12-14')).toBe(true)
    expect(Pe.isDue(p('2026-12-10'), '2026-12-14')).toBe(false)
    expect(Pe.isDue(p(null), '2026-12-14')).toBe(true)
    expect(Pe.metaLine(p('2026-12-05'), '2026-12-14')).toBe('Every week · last contact 9 days ago')
    expect(Pe.metaLine(p('2026-11-30', 'Every 2 weeks'), '2026-12-14')).toBe('Every 2 weeks · due today')
    expect(Pe.metaLine(p('2026-12-14'), '2026-12-14')).toBe('Every week · contacted today')
  })
})

describe('money', () => {
  it('validates income and splits 50/30/20', () => {
    expect(M.parseWholeKr('32k')).toBeNull()
    expect(M.parseWholeKr('0')).toBeNull()
    expect(M.parseWholeKr(' 32000 ')).toBe(32000)
    const b = M.buckets(32000, { Needs: 12450, Wants: 9800, Savings: 6400 })
    expect(b.map((x) => x.budget)).toEqual([16000, 9600, 6400])
    expect(b[0].note).toBe('3,550 kr left this month')
    expect(b[1].note).toBe('200 kr over, worth a look in the weekly review')
    expect(b[2].note).toBe('Target reached this month')
    expect(M.savedPct(32000, { Needs: 0, Wants: 0, Savings: 6400 })).toBe(20)
  })
})

describe('evening', () => {
  it('formats sleep and finds the last value', () => {
    expect(E.sleepLabel(7.5)).toBe('7 h 30 min')
    expect(E.clampSleep(15)).toBe(14)
    const logs = { '2026-12-12': { sleepH: 7, mood: 3, firstAction: null, done: true } }
    expect(E.lastSleep(logs, '2026-12-14')).toBe(7)
  })
  it('suggests the Floor after one missed day, never on day one', () => {
    expect(E.missedYesterday({}, '2026-12-14')).toBe(false)
    const done = { sleepH: 7, mood: 3, firstAction: null, done: true }
    expect(E.missedYesterday({ '2026-12-12': done }, '2026-12-14')).toBe(true)
    expect(E.missedYesterday({ '2026-12-13': done }, '2026-12-14')).toBe(false)
    expect(E.tallyLine({ task: 2, note: 1 })).toBe('2 tasks · 1 note')
  })
})

describe('dashboard, plan, calendar', () => {
  it('words metrics and status', () => {
    expect(D.metricLine('body', 5)).toBe('5 of 7 nights 7h+')
    expect(D.onTarget('home', 1)).toBe(false)
    expect(D.onTarget('play', 6)).toBe(true)
  })
  it('opens one install week at a time', () => {
    expect(currentWeek('2026-12-06', '2026-12-14')).toBe(2)
    const v = planView('2026-12-06', '2026-12-14', { '0-0': true, '1-0': true })
    expect(v.weeks.map((w) => w.open)).toEqual([true, true, false, false])
    expect(v.label).toBe('2 of 16 steps done')
    expect(v.weeks[2].status).toBe('Opens 20 Dec')
  })
  it('handles weeks and months', () => {
    expect(weekStart('2026-12-17')).toBe('2026-12-14')
    expect(isoWeek('2026-12-14')).toBe(51)
    expect(weekLabel('2026-12-14')).toBe('Week 51 · 14–20 December')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(prevMonth('2026-01')).toBe('2025-12')
  })
})

import { nextWeekly, nextMonthly, nextQuarterly, nextYearly } from './reviews'
describe('review dates', () => {
  it('weekly is the coming Sunday, today on a Sunday', () => {
    expect(nextWeekly('2026-12-14')).toBe('2026-12-20')
    expect(nextWeekly('2026-12-20')).toBe('2026-12-20')
  })
  it('monthly is the last day of the month', () => expect(nextMonthly('2026-02-03')).toBe('2026-02-28'))
  it('quarterly and yearly are last Sundays', () => {
    expect(nextQuarterly('2026-12-14')).toBe('2026-12-27')
    expect(nextQuarterly('2026-12-28')).toBe('2027-03-28')
    expect(nextYearly('2026-12-14')).toBe('2026-12-27')
  })
})

import { nextFire, stillUseful } from './reminders'
import { hoursByDomain } from './calendarHours'
describe('reminders', () => {
  it('fires later today, else tomorrow; weekly on Sunday', () => {
    const mon7 = new Date(2026, 11, 14, 7, 0)
    expect(nextFire('morning', '07:15', mon7).getDate()).toBe(14)
    expect(nextFire('morning', '07:15', new Date(2026, 11, 14, 8, 0)).getDate()).toBe(15)
    expect(nextFire('weekly', '17:00', mon7).getDate()).toBe(20)
    expect(nextFire('weekly', '17:00', new Date(2026, 11, 20, 18, 0)).getDate()).toBe(27)
  })
  it('skips reminders whose job is done', () => {
    expect(stillUseful('morning', { pickedToday: true, eveningDoneToday: false, weeklyDoneThisWeek: false })).toBe(false)
    expect(stillUseful('afternoon', { pickedToday: true, eveningDoneToday: true, weeklyDoneThisWeek: true })).toBe(true)
  })
})
describe('calendar hours', () => {
  it('counts coloured timed events, clipped to the week, to the half hour', () => {
    const from = new Date(2026, 11, 14), to = new Date(2026, 11, 21)
    const ev = (c: string | undefined, s: string, e: string) => ({ colorId: c, start: { dateTime: s }, end: { dateTime: e } })
    const h = hoursByDomain([
      ev('9', '2026-12-14T09:00:00', '2026-12-14T11:20:00'), // Blueberry → work 2h20
      ev('1', '2026-12-13T23:00:00', '2026-12-14T01:00:00'), // Lavender, half before the week → mind 1h
      ev(undefined, '2026-12-15T09:00:00', '2026-12-15T10:00:00'), // calendar colour: not counted
      { colorId: '6', start: { date: '2026-12-16' }, end: { date: '2026-12-17' } }, // all-day: not counted
    ], { mind: 'Lavender', work: 'Blueberry', play: 'Tangerine', meaning: 'Peacock' }, from, to)
    expect(h).toEqual({ mind: 1, work: 2.5, play: 0, meaning: 0 })
  })
})
