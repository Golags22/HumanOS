import { Link, useNavigate } from 'react-router-dom'
import { Screen } from '../layout/Screen'
import { FeatureCard, PrimaryLink, TextButton, TipNote } from '../components/kit'
import { useNow, useToday } from '../../logic/hooks'
import { useStore } from '../../logic/store'
import { FLOOR_TIP, floorItems } from '../../logic/floor'
import { dayPart } from '../../logic/time'
import { dayKey } from '../../logic/time'
import { firstActionFromYesterday, missedYesterday } from '../../logic/evening'
import { weekStart } from '../../logic/calendar'

/**
 * Today. One card at a time, chosen by the time of day (structure doc, content hierarchy):
 * morning → pick outcomes; afternoon → nothing, or the weekly review on Sunday; evening → evening check-in;
 * after a missed day → the Floor banner. Boards: “Today · morning”, “Today · evening”, “Today · after a missed day”.
 */
export function Today() {
  const now = useNow()
  const t = useToday(now)
  const toggleOutcome = useStore((s) => s.toggleOutcome)
  const toggleFloor = useStore((s) => s.toggleFloorItem)
  const dismissTip = useStore((s) => s.dismissFloorTip)
  const wake = useStore((s) => s.wake)
  const logs = useStore((s) => s.evening)
  const inboxCount = useStore((s) => s.items.filter((i) => i.kind === 'inbox').length)
  const missedDismissed = useStore((s) => s.missedDismissed)
  const dismissMissed = useStore((s) => s.dismissMissed)
  const weeklyDone = useStore((s) => s.weeklyDone)
  const navigate = useNavigate()
  const today = dayKey(now)
  const part = dayPart(now)
  const tonight = logs[today]
  const first = firstActionFromYesterday(logs, today)

  let card = null
  if (missedYesterday(logs, today) && missedDismissed !== today && !t.hasOutcomes) {
    card = (
      <FeatureCard eyebrow="Today" title="Rough day? Start with the Floor." text="Just the four above count today. Outcomes can wait." className="mx-4 desk:mx-0 desk:max-w-[640px]">
        <PrimaryLink to="/floor">Open the Floor</PrimaryLink>
        <TextButton className="h-touch" onClick={() => { dismissMissed(); navigate('/outcomes') }}>Plan a normal day instead</TextButton>
      </FeatureCard>
    )
  } else if (part === 'evening' && !tonight?.done) {
    const n = inboxCount
    card = (
      <FeatureCard eyebrow="Evening · about 2 min" title="Close your day" text={n > 0 ? `${n} inbox item${n === 1 ? '' : 's'}, sleep, mood and tomorrow’s first action.` : 'Sleep, mood and tomorrow’s first action.'} className="mx-4 desk:mx-0 desk:max-w-[640px]">
        <PrimaryLink to="/evening">{tonight ? 'Finish evening check-in' : 'Start evening check-in'}</PrimaryLink>
      </FeatureCard>
    )
  } else if (part === 'morning' && !t.hasOutcomes) {
    card = (
      <FeatureCard eyebrow="Morning · about 1 min" title="Pick your 3 outcomes" text={first ? `Suggested first: “${first}”, the first action you named last night.` : undefined} className="mx-4 desk:mx-0 desk:max-w-[640px]">
        <PrimaryLink to="/outcomes" className={first ? '' : 'mt-2'}>Pick outcomes</PrimaryLink>
      </FeatureCard>
    )
  } else if (part === 'afternoon' && now.getDay() === 0 && !weeklyDone[weekStart(today)]) {
    card = (
      <FeatureCard eyebrow="Weekly review · about 60 min" title="Weekly review is ready" className="mx-4 desk:mx-0 desk:max-w-[640px]">
        <PrimaryLink to="/reviews/weekly" className="mt-2">Start weekly review</PrimaryLink>
      </FeatureCard>
    )
  }

  return (
    <Screen title={t.greeting} sub={t.date} bottom={card}>
      <div className="desk:flex desk:max-w-[760px] desk:flex-col desk:gap-6">
        <section aria-labelledby="out" className="flex flex-col gap-2 px-4 pt-5 desk:px-0 desk:pt-0">
          <div className="flex items-baseline justify-between px-1 desk:px-0">
            <h2 id="out" className="text-section font-semibold desk:text-body">Today’s outcomes</h2>
            {t.hasOutcomes && <Link to="/outcomes" className="hidden text-small font-medium text-pri-text desk:inline">Change</Link>}
          </div>
          {t.hasOutcomes ? (
            <>
              {t.outcomes.map((o) => (
                <label key={o.id} className="flex min-h-14 cursor-pointer items-center gap-[14px] rounded-card border border-line bg-surf px-4 py-2">
                  <input type="checkbox" checked={o.done} onChange={() => toggleOutcome(o.id)} className="h-[22px] w-[22px] accent-[var(--primary)]" />
                  <span className={`text-body font-medium ${o.done ? 'text-muted line-through' : ''}`}>{o.title}</span>
                </label>
              ))}
              {t.caption && <p className="px-1 text-caption text-muted">{t.caption}</p>}
            </>
          ) : (
            <p className="rounded-card border-[1.5px] border-dashed border-line px-4 py-[18px] text-center text-small leading-[1.45] text-muted">Nothing picked yet. Three is the most; one is enough.</p>
          )}
        </section>

        <section aria-labelledby="floorh" className="flex flex-col gap-2 px-4 pt-5 desk:px-0 desk:pt-0">
          <div className="flex items-baseline justify-between px-1 desk:px-0">
            <h2 id="floorh" className="text-section font-semibold desk:text-body">The Floor</h2>
            <Link to="/floor" className="text-small font-medium text-pri-text">Rough day?</Link>
          </div>
          {t.showFloorTip && <TipNote text={FLOOR_TIP} onDismiss={dismissTip} />}
          <div className="grid grid-cols-2 gap-2 desk:grid-cols-4">
            {floorItems(wake).map((f) => (
              <label key={f.key} className="flex min-h-12 cursor-pointer items-center gap-[10px] rounded-control border border-line bg-surf px-3 text-small font-medium">
                <input type="checkbox" checked={t.floor[f.key]} onChange={() => toggleFloor(f.key)} className="h-5 w-5 accent-[var(--primary)]" />
                {f.label}
              </label>
            ))}
          </div>
        </section>
      </div>
    </Screen>
  )
}
