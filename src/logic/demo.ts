/**
 * Sample content from the approved canvas, for the preview build only (VITE_DEMO=1).
 * A real install starts empty. Dates are relative to the day the preview opens.
 */
import type { Data } from './store'
import { newId } from './store'
import { dayKey } from './time'
import { addDays, monthKey, prevMonth, weekStart } from './calendar'

export function demoData(now: Date): Partial<Data> {
  const t = dayKey(now)
  const ago = (h: number) => new Date(now.getTime() - h * 3_600_000).toISOString()
  const item = (title: string, kind: 'inbox' | 'task' | 'note', h: number) => ({ id: newId(), title, note: '', kind, createdAt: ago(h), updatedAt: ago(h) })
  const m = monthKey(t), m1 = prevMonth(m), m2 = prevMonth(m1), m3 = prevMonth(m2)
  const wk = weekStart(t)
  const mealsWeek: [string, string, string][] = [
    ['Oatmeal with berries', 'Leftover lentil soup', 'Salmon, potatoes and greens'], ['Yoghurt and granola', 'Chicken wrap', 'Vegetable curry'],
    ['Eggs on toast', 'Curry leftovers', 'Pasta with tomato and beans'], ['Oatmeal with berries', 'Big salad with feta', 'Fish tacos'],
    ['Yoghurt and granola', 'Soup and bread', 'Pizza night'], ['Pancakes', 'Out with friends', ''], ['Eggs and rye bread', 'Leftovers', 'Chili sin carne'],
  ]
  const sleep = [7, 7.5, 6, 8, 7, 6.5, 7]
  return {
    onboarded: true,
    items: [
      item('Ask Lea about the Q1 budget line', 'inbox', 2), item('Book dentist before February', 'inbox', 5), item('Idea: Sunday walk with Mum each month', 'inbox', 26),
      item('Renew car insurance', 'inbox', 34), item('Article on sleep and focus', 'inbox', 50),
      item('Send the Q1 plan draft to Lea', 'task', 60), item('Pay the electricity bill', 'task', 70), item('Call the bank about the loan', 'task', 80),
      item('Things I say no to this year', 'note', 300), item('Gift ideas', 'note', 400),
    ],
    projects: [
      { id: newId(), title: 'Launch the Q1 plan', outcome: 'Plan approved by the team by 15 January', next: 'Send the draft to Lea', domain: 'work', status: 'active', startedAt: addDays(t, -13), finishedAt: null,
        log: [{ text: 'Agreed scope with Lea', date: addDays(t, -12) }, { text: 'Collected numbers from finance', date: addDays(t, -10) }, { text: 'Wrote the first draft', date: addDays(t, -4) }] },
      { id: newId(), title: 'Fix the kitchen tap', outcome: 'Tap works and stops dripping', next: 'Book a plumber', domain: 'home', status: 'active', startedAt: addDays(t, -6), finishedAt: null, log: [] },
      { id: newId(), title: 'Learn basic Spanish', outcome: 'Order dinner in Spanish in Seville', next: 'Pick a course', domain: 'mind', status: 'paused', startedAt: addDays(t, -40), finishedAt: null, log: [] },
      { id: newId(), title: 'Switch to a better bank', outcome: 'All accounts moved, old ones closed', next: '', domain: 'money', status: 'done', startedAt: addDays(t, -50), finishedAt: addDays(t, -12), log: [] },
    ],
    people: [
      { id: newId(), name: 'Mum', rhythm: 'Every week', lastContact: addDays(t, -9), note: '' },
      { id: newId(), name: 'Jonas', rhythm: 'Every 2 weeks', lastContact: addDays(t, -14), note: '' },
      { id: newId(), name: 'Lea', rhythm: 'Monthly', lastContact: addDays(t, -8), note: '' },
      { id: newId(), name: 'Grandad', rhythm: 'Monthly', lastContact: addDays(t, -12), note: '' },
      { id: newId(), name: 'Sara', rhythm: 'Every 2 months', lastContact: addDays(t, -21), note: '' },
    ],
    income: '32000', goodIncome: 32000,
    txs: [
      { id: newId(), date: t, what: 'Netto, groceries', part: 'Needs', kind: 'spent', amount: 412 },
      { id: newId(), date: addDays(t, -1) < `${m}-01` ? `${m}-01` : addDays(t, -1), what: 'Cinema', part: 'Wants', kind: 'spent', amount: 180 },
      { id: newId(), date: `${m}-10` <= t ? `${m}-10` : `${m}-01`, what: 'Train card', part: 'Needs', kind: 'spent', amount: 520 },
      { id: newId(), date: `${m}-06` <= t ? `${m}-06` : `${m}-01`, what: 'Dinner with Sara', part: 'Wants', kind: 'spent', amount: 460 },
      { id: newId(), date: `${m}-01`, what: 'Rent', part: 'Needs', kind: 'spent', amount: 9500 },
      { id: newId(), date: `${m}-01`, what: 'Transfer to savings', part: 'Savings', kind: 'received', amount: 6400 },
    ],
    meals: Object.fromEntries(mealsWeek.map(([b, l, d], i) => [addDays(wk, i), { breakfast: b, lunch: l, dinner: d }])),
    ideas: ['Shakshuka', 'Chili sin carne', 'Poke bowl', 'Pea soup', 'Pizza night', 'Frikadeller', 'Fish tacos', 'Lentil soup'],
    evening: Object.fromEntries(sleep.map((h, i) => [addDays(t, -7 + i), { sleepH: h, mood: [4, 3, 3, 4, 5, 3, 4][i], firstAction: i === 6 ? 'Send the Q1 plan draft' : null, done: true }])),
    weekly: { [wk]: { mind: 2, work: 8, play: 6, meaning: 3, savedPct: null, contacted: null, overdue: 1 } },
    scores: {
      [m1]: { body: 4, mind: 3, work: 3, money: 4, relationships: 4, home: 2, play: 4, meaning: 3 },
      [m2]: { body: 4, mind: 3, work: 4, money: 4, relationships: 4, home: 3, play: 3, meaning: 3 },
      [m3]: { body: 3, mind: 3, work: 3, money: 3, relationships: 4, home: 3, play: 3, meaning: 2 },
    },
    focus: 'work',
    quarterOutcomes: ['Run a half marathon', 'Save 60,000 kr', 'Finish the kitchen'],
    charter: { theme: 'A year of fewer, better things', statement: 'I want a calm, healthy life where I do focused work I’m proud of and show up for the people I love.', values: ['Health', 'Family', 'Craft', 'Calm', 'Freedom'], nos: ['Meetings without an agenda', 'Buying things on impulse', 'Screens after 22:00'] },
    planStart: addDays(t, -8),
    planDone: { '0-0': true, '0-1': true, '0-2': true, '0-3': true, '1-0': true },
  }
}
