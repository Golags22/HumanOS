import { useState } from 'react'
import { Screen } from '../layout/Screen'
import { INPUT, PrimaryButton } from '../components/kit'
import { Icon } from '../icons'
import { useStore } from '../../logic/store'
import { useNow } from '../../logic/hooks'
import { dayKey } from '../../logic/time'
import { addDays, monthName, monthKey, weekLabel, weekStart, weekdayDay, weekdayShort } from '../../logic/calendar'
import type { Meal } from '../../logic/types'

const MEALS: { id: Meal; label: string }[] = [{ id: 'breakfast', label: 'Breakfast' }, { id: 'lunch', label: 'Lunch' }, { id: 'dinner', label: 'Dinner' }]
const CHIP = 'inline-flex h-10 items-center rounded-full border border-line bg-surf px-[14px] text-small text-ink'
const NAVBTN = 'flex h-touch w-touch items-center justify-center rounded-control border border-line bg-surf text-ink'

/** Week of meals and an ideas pool. Boards: “Food planner”, “Food planner · desktop”. */
export function Food() {
  const now = useNow()
  const today = dayKey(now)
  const [offset, setOffset] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const [edit, setEdit] = useState<{ date: string; meal: Meal } | 'idea' | null>(null)
  const meals = useStore((s) => s.meals)
  const ideas = useStore((s) => s.ideas)
  const start = addDays(weekStart(today), offset * 7)
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const phoneDays = showAll ? days : days.slice(0, 4)

  return (
    <Screen title="Food planner" sub={`${monthName(monthKey(start))} · plan once, decide nothing at 18:00`} back={{ to: '/more', label: 'Back to More' }}>
      <div className="flex items-center justify-between px-4 pt-[14px] desk:justify-start desk:gap-3 desk:px-0 desk:pt-0">
        <button type="button" aria-label="Previous week" onClick={() => setOffset(offset - 1)} className={NAVBTN}><Icon name="back" size={20} /></button>
        <p className="text-section font-semibold desk:text-body">{weekLabel(start)}</p>
        <button type="button" aria-label="Next week" onClick={() => setOffset(offset + 1)} className={NAVBTN}><Icon name="chevron" size={20} /></button>
      </div>

      {/* Phone: day cards */}
      <div className="flex flex-col gap-2 px-4 pt-3 desk:hidden">
        {phoneDays.map((d) => (
          <div key={d} className="flex flex-col gap-[6px] rounded-card border border-line bg-surf px-4 py-[14px]">
            <h2 className={`mb-[2px] text-section font-semibold ${d === today ? 'text-pri-text' : ''}`}>{weekdayDay(d)}{d === today ? ' · today' : ''}</h2>
            {MEALS.map((m) => (
              <button key={m.id} type="button" onClick={() => setEdit({ date: d, meal: m.id })} className="flex gap-3 text-left text-small leading-[1.4]">
                <span className="w-[72px] flex-none text-muted">{m.label}</span><span className={meals[d]?.[m.id] ? '' : 'text-pri-text font-semibold'}>{meals[d]?.[m.id] || 'Add'}</span>
              </button>
            ))}
          </div>
        ))}
        {!showAll && <button type="button" onClick={() => setShowAll(true)} className="flex h-touch items-center justify-center text-section font-semibold text-pri-text">Show Friday to Sunday</button>}
      </div>

      {/* Desktop: the week as a grid */}
      <div className="hidden overflow-x-auto pt-4 desk:block">
        <div className="grid min-w-[980px] grid-cols-[96px_repeat(7,minmax(0,1fr))] gap-2">
          <span />
          {days.map((d) => <p key={d} className={`px-1 pb-1 text-small font-semibold ${d === today ? 'text-pri-text' : ''}`}>{weekdayShort(d)}{d === today ? ' · today' : ''}</p>)}
          {MEALS.map((m) => [
            <p key={m.id} className="self-center text-caption font-semibold text-muted">{m.label}</p>,
            ...days.map((d) => meals[d]?.[m.id] ? (
              <button key={d + m.id} type="button" onClick={() => setEdit({ date: d, meal: m.id })} className="min-h-[76px] rounded-control border border-line bg-surf px-3 py-[10px] text-left text-small leading-[1.35] text-ink">{meals[d]?.[m.id]}</button>
            ) : (
              <button key={d + m.id} type="button" onClick={() => setEdit({ date: d, meal: m.id })} className="flex min-h-[76px] items-center justify-center rounded-control border-[1.5px] border-dashed border-line text-small font-semibold text-pri-text">Add</button>
            )),
          ])}
        </div>
      </div>

      <section className="flex flex-col gap-[10px] px-4 pt-3 desk:px-0 desk:pt-6">
        <h2 className="px-1 text-section font-semibold desk:px-0 desk:text-body">Ideas pool</h2>
        <div className="flex flex-wrap gap-2">
          {ideas.map((t) => <span key={t} className={CHIP}>{t}</span>)}
          <button type="button" onClick={() => setEdit('idea')} className="inline-flex h-10 items-center rounded-full border-[1.5px] border-dashed border-line px-[14px] text-small font-semibold text-pri-text">Add idea</button>
        </div>
      </section>
      {edit && <MealSheet edit={edit} onClose={() => setEdit(null)} />}
    </Screen>
  )
}

/** Edit one meal, or add an idea. Not drawn on the canvas: built from the capture sheet’s parts. */
function MealSheet({ edit, onClose }: { edit: { date: string; meal: Meal } | 'idea'; onClose: () => void }) {
  const meals = useStore((s) => s.meals)
  const ideas = useStore((s) => s.ideas)
  const setMeal = useStore((s) => s.setMeal)
  const addIdea = useStore((s) => s.addIdea)
  const isIdea = edit === 'idea'
  const [text, setText] = useState(isIdea ? '' : meals[edit.date]?.[edit.meal] ?? '')
  const title = isIdea ? 'Add an idea' : `${MEALS.find((m) => m.id === edit.meal)!.label} · ${weekdayDay(edit.date)}`
  const save = () => { if (isIdea) addIdea(text); else setMeal(edit.date, edit.meal, text); onClose() }
  return (
    <div className="fixed inset-0 z-40" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="absolute inset-0 bg-[rgba(8,10,14,0.45)]" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-labelledby="meal-t" className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[480px] flex-col gap-3 rounded-t-feature bg-surf px-4 safe-b pt-[10px] shadow-sheet">
        <span aria-hidden="true" className="h-1 w-9 self-center rounded-[2px] bg-line" />
        <div className="flex items-center justify-between"><label id="meal-t" htmlFor="meal" className="text-body font-semibold">{title}</label><button type="button" onClick={onClose} className="h-touch px-2 text-section text-muted">Cancel</button></div>
        <input id="meal" autoFocus type="text" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} className={`${INPUT} !border-2 !border-pri !bg-bg`} />
        {!isIdea && ideas.length > 0 && <div className="flex flex-wrap gap-2">{ideas.map((t) => <button key={t} type="button" onClick={() => setText(t)} className={CHIP}>{t}</button>)}</div>}
        <PrimaryButton disabled={isIdea && !text.trim()} onClick={save}>Save</PrimaryButton>
      </div>
    </div>
  )
}
