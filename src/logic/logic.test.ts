import { describe, expect, it } from 'vitest'
import { togglePick, addOwn, toOutcomes, outcomesCaption, isFull } from './outcomes'
import { capture, sortInto, remove, view, canSave } from './inbox'
import { greeting, dayPart, capturedLabel, longDate, dayKey } from './time'
import { resolveTheme, toggledPref, toggleLabel } from './theme'
import { nextIndex } from './roving'
import { canDismissOnAction, TOAST_MIN_MS } from './toast'
import { toggleFloor, emptyFloor } from './floor'

describe('outcomes', () => {
  it('allows at most three and no duplicates', () => {
    let p: string[] = []
    for (const t of ['a', 'b', 'c', 'd']) p = togglePick(p, t)
    expect(p).toEqual(['a', 'b', 'c'])
    expect(isFull(p)).toBe(true)
    expect(addOwn(['a'], ' a ')).toEqual(['a'])
    expect(addOwn(['a'], '   ')).toEqual(['a'])
    expect(togglePick(p, 'b')).toEqual(['a', 'c'])
  })
  it('keeps done state when re-picking', () => {
    const prev = [{ id: '1', title: 'a', done: true }]
    let n = 0
    expect(toOutcomes(['a', 'b'], prev, () => `n${++n}`)).toEqual([{ id: '1', title: 'a', done: true }, { id: 'n1', title: 'b', done: false }])
  })
  it('words the caption from the copy deck', () => {
    expect(outcomesCaption([])).toBeNull()
    expect(outcomesCaption([{ id: '1', title: 'a', done: false }])).toBe('One is enough today.')
    expect(outcomesCaption([1, 2, 3].map((i) => ({ id: `${i}`, title: `${i}`, done: true })))).toBe('All three done.')
  })
})

describe('inbox', () => {
  it('captures, sorts and removes', () => {
    expect(canSave('  ')).toBe(false)
    let items = capture([], ' Call bank ', 'x', '2026-12-14T10:00:00Z')
    expect(items[0]).toMatchObject({ title: 'Call bank', kind: 'inbox' })
    items = sortInto(items, 'x', 'task', '2026-12-14T11:00:00Z')
    expect(view(items, 'task')).toHaveLength(1)
    expect(view(items, 'inbox')).toHaveLength(0)
    expect(remove(items, 'x')).toEqual([])
  })
})

describe('time', () => {
  const at = (h: number) => new Date(2026, 11, 14, h, 5)
  it('uses the approved greeting boundaries', () => {
    expect(greeting(at(11))).toBe('Good morning')
    expect(greeting(at(12))).toBe('Good afternoon')
    expect(greeting(at(17))).toBe('Good afternoon')
    expect(greeting(at(18))).toBe('Good evening')
    expect(dayPart(at(0))).toBe('morning')
  })
  it('formats dates as in the design', () => {
    expect(longDate(new Date(2026, 11, 14))).toBe('Monday, 14 December')
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05')
    const now = new Date(2026, 11, 14, 15, 0)
    expect(capturedLabel(new Date(2026, 11, 14, 14, 12).toISOString(), now)).toBe('Today, 14:12')
    expect(capturedLabel(new Date(2026, 11, 13, 21, 5).toISOString(), now)).toBe('Yesterday, 21:05')
    expect(capturedLabel(new Date(2026, 11, 12, 18, 2).toISOString(), now)).toBe('Saturday, 18:02')
    expect(capturedLabel(new Date(2026, 11, 2, 9, 0).toISOString(), now)).toBe('2 Dec')
  })
})

describe('theme, roving focus, toast, floor', () => {
  it('toggles to the opposite of what shows', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(toggledPref('system', true)).toBe('light')
    expect(toggledPref('light', true)).toBe('dark')
    expect(toggleLabel('dark')).toBe('Switch to light mode')
  })
  it('moves focus with arrow keys and wraps', () => {
    expect(nextIndex(2, 3, 'ArrowRight')).toBe(0)
    expect(nextIndex(0, 3, 'ArrowLeft')).toBe(2)
    expect(nextIndex(1, 3, 'End')).toBe(2)
    expect(nextIndex(1, 3, 'a')).toBeNull()
  })
  it('keeps a toast at least 8 seconds', () => {
    const t = { id: 1, text: 'x', shownAt: 0 }
    expect(canDismissOnAction(t, TOAST_MIN_MS - 1)).toBe(false)
    expect(canDismissOnAction(t, TOAST_MIN_MS)).toBe(true)
  })
  it('toggles Floor items', () => {
    expect(toggleFloor(emptyFloor(), 'walk').walk).toBe(true)
  })
})
