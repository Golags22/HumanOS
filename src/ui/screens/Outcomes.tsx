import { useNavigate } from 'react-router-dom'
import { FlowScreen } from '../layout/Screen'
import { Icon } from '../icons'
import { useNow, useOutcomePicker } from '../../logic/hooks'
import { useStore } from '../../logic/store'
import { addOwn, togglePick } from '../../logic/outcomes'

/** Pick up to 3 outcomes. Board: “Pick outcomes”. */
export function Outcomes() {
  const now = useNow()
  const p = useOutcomePicker(now)
  const setOutcomes = useStore((s) => s.setOutcomes)
  const navigate = useNavigate()
  const finish = () => {
    setOutcomes(p.picked)
    navigate('/')
  }
  const ownOk = p.own.trim() !== '' && !p.full
  const add = () => {
    p.setPicked(addOwn(p.picked, p.own))
    p.setOwn('')
  }

  return (
    <FlowScreen barTitle="Morning check-in" close={finish} bottom={<button type="button" onClick={finish} className="flex h-[52px] w-full items-center justify-center rounded-button bg-pri text-body font-semibold text-on-pri">Set my day</button>}>
      <section className="flex flex-col gap-[10px] px-5 pt-6">
        <h2 className="text-question font-bold">Pick up to 3 outcomes</h2>
        <p className="text-section leading-[1.5] text-muted">{p.question}</p>
      </section>

      <section aria-labelledby="picked" className="flex flex-col gap-2 px-4 pt-5">
        <h2 id="picked" className="px-1 text-section font-semibold">Today’s outcomes · {p.countLabel}</h2>
        {p.picked.length === 0 && <p className="rounded-card border-[1.5px] border-dashed border-line p-4 text-center text-small text-muted">Nothing picked yet.</p>}
        {p.picked.map((t, i) => (
          <div key={t} className="flex min-h-14 items-center gap-3 rounded-card border border-line bg-surf py-[6px] pl-[14px] pr-[6px]">
            <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-pri text-caption font-bold text-on-pri">{i + 1}</span>
            <span className="flex-1 text-body font-medium">{t}</span>
            <button type="button" aria-label={`Remove ${t}`} onClick={() => p.setPicked(togglePick(p.picked, t))} className="flex h-touch w-touch items-center justify-center rounded-[10px] text-muted">
              <Icon name="close" size={18} stroke={2} />
            </button>
          </div>
        ))}
        {p.full && <p className="px-1 text-caption leading-[1.45] text-muted">Three is the most. Remove one to add another.</p>}
      </section>

      <section className="flex flex-col gap-[6px] px-4 pt-4">
        <label htmlFor="own" className="text-small font-semibold">Write your own</label>
        <div className="flex gap-2">
          <input
            id="own"
            type="text"
            value={p.own}
            onChange={(e) => p.setOwn(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && ownOk) add() }}
            placeholder="e.g. Call the bank at 9:00"
            className="h-12 min-w-0 flex-1 rounded-control border border-field bg-surf px-[14px] text-body text-ink"
          />
          <button type="button" onClick={add} disabled={!ownOk} className={`h-12 rounded-control bg-pri px-[18px] text-section font-semibold text-on-pri ${ownOk ? '' : 'opacity-45'}`}>Add</button>
        </div>
      </section>

      {p.suggestionGroups.length > 0 && (
        <section className="flex flex-col gap-3 px-4 pt-[18px]">
          <h2 className="px-1 text-section font-semibold">Suggestions</h2>
          {p.suggestionGroups.map((g) => (
            <div key={g.title} className="flex flex-col gap-[6px]">
              <p className="mx-1 text-caption font-semibold text-muted">{g.title}</p>
              {g.items.map((t) => {
                const on = p.picked.includes(t)
                const dis = p.full && !on
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    disabled={dis}
                    onClick={() => p.setPicked(togglePick(p.picked, t))}
                    className={`flex min-h-12 items-center gap-[10px] rounded-control border-[1.5px] pl-[14px] pr-2 text-left text-section text-ink ${on ? 'border-pri bg-tint' : 'border-line bg-surf'} ${dis ? 'opacity-45' : ''}`}
                  >
                    <span className="flex-1">{t}</span>
                    <span aria-hidden="true" className={`flex h-7 w-7 items-center justify-center rounded-full ${on ? 'bg-pri text-on-pri' : 'bg-seg text-ink'}`}>
                      <Icon name={on ? 'check' : 'plus'} size={14} stroke={on ? 2.6 : 2.4} />
                    </span>
                  </button>
                )
              })}
            </div>
          ))}
        </section>
      )}
    </FlowScreen>
  )
}
