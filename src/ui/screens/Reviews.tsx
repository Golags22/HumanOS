import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FlowScreen, Screen } from '../layout/Screen'
import { Chips, Dot, DoneMark, EmptyLine, Field, INPUT, AREA, Intro, PrimaryButton, StepProgress, TextButton, ScoreBar } from '../components/kit'
import { Icon, type IconName } from '../icons'
import { useStore } from '../../logic/store'
import { useNow } from '../../logic/hooks'
import { useDomains } from '../../logic/useDomains'
import { dayKey } from '../../logic/time'
import { DOMAINS, SCORE_WORDS, WEEKLY_STEPS, type DomainId } from '../../logic/catalog'
import { dayWithWeekday, history, nextMonthly, nextQuarterly, nextWeekly, nextYearly } from '../../logic/reviews'
import { addDays, longDay, monthKey, monthName, prevMonth, quarterOf, shortDay, weekStart } from '../../logic/calendar'
import { metricLine } from '../../logic/dashboard'
import { view } from '../../logic/inbox'
import { byStatus } from '../../logic/projects'
import { isDue, metaLine, initials } from '../../logic/people'
import { nextIndex } from '../../logic/roving'

/** One shared empty value, so store selectors stay stable between renders. */
const NONE: Partial<Record<DomainId, number>> = {}

/* ---------------- Reviews overview ---------------- */

/** Board: “Reviews”. */
export function Reviews() {
  const now = useNow()
  const today = dayKey(now)
  const weeklyDone = useStore((s) => s.weeklyDone)
  const scores = useStore((s) => s.scores)
  const quarterly = useStore((s) => s.quarterly)
  const rows: { to: string; icon: IconName; name: string; meta: string; date: string }[] = [
    { to: '/reviews/weekly', icon: 'reviews', name: 'Weekly review', meta: '60 min · inbox, metrics, projects', date: nextWeekly(today) },
    { to: '/reviews/monthly', icon: 'dashboard', name: 'Monthly scoring', meta: '90 min · score 8 domains 1–5', date: nextMonthly(today) },
    { to: '/reviews/quarterly', icon: 'plan', name: 'Quarterly review', meta: 'Half a day · 3 outcomes, focus domain', date: nextQuarterly(today) },
    { to: '/reviews/year', icon: 'charter', name: 'Year in review', meta: 'Look back, choose next year’s theme', date: nextYearly(today) },
  ]
  const hist = history(weeklyDone, Object.keys(scores), Object.keys(quarterly))
  return (
    <Screen title="Reviews" sub="Your update loops" back={{ to: '/more', label: 'Back to More' }}>
      <div className="desk:max-w-[760px]">
        <section className="flex flex-col gap-2 px-4 pt-[18px] desk:px-0 desk:pt-0">
          <h2 className="px-1 text-section font-semibold desk:px-0">Coming up</h2>
          <ul className="rounded-card border border-line bg-surf [&>li:not(:last-child)]:border-b [&>li]:border-line">
            {rows.map((r) => (
              <li key={r.to}><Link to={r.to} className="flex min-h-[68px] items-center gap-[14px] py-3 pl-[14px] pr-3 text-ink">
                <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-tint text-pri-text"><Icon name={r.icon} size={20} /></span>
                <span className="flex flex-1 flex-col gap-[1px]"><span className="text-body font-semibold">{r.name}</span><span className="text-caption text-muted">{r.meta}</span></span>
                <span className="text-right text-caption font-medium text-muted">{r.date === today ? 'Today' : <>{dayWithWeekday(r.date).split(' ')[0]}<br />{dayWithWeekday(r.date).split(' ').slice(1).join(' ')}</>}</span>
              </Link></li>
            ))}
          </ul>
        </section>
        <section className="flex flex-col gap-2 px-4 pt-5 desk:px-0">
          <h2 className="px-1 text-section font-semibold desk:px-0">History</h2>
          {hist.length === 0 ? <EmptyLine>Finished reviews appear here.</EmptyLine> : (
            <ul className="rounded-card border border-line bg-surf [&>li:not(:last-child)]:border-b [&>li]:border-line">
              {hist.map((h, i) => <li key={i} className="flex min-h-[52px] items-center justify-between px-4"><span className="text-section">{h.title}</span><span className="text-caption text-muted">{shortDay(h.date)}</span></li>)}
            </ul>
          )}
        </section>
      </div>
    </Screen>
  )
}

/* ---------------- Weekly review ---------------- */

/** Board: “Weekly review · desktop”. Step 3 is drawn on the canvas; the other steps reuse designed parts. */
export function WeeklyReview() {
  const now = useNow()
  const today = dayKey(now)
  const wk = weekStart(today)
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const finishWeekly = useStore((s) => s.finishWeekly)
  const next = () => { if (step === 6) { finishWeekly(wk); navigate('/reviews') } else setStep(step + 1) }
  return (
    <Screen title="Weekly review" sub={`Reviews › ${longDay(today)} · about 60 min · saved as you go`} back={{ to: '/reviews', label: 'Back to Reviews' }}>
      <div className="flex flex-wrap items-start gap-8 px-4 pt-4 desk:px-0 desk:pt-0">
        <ol aria-label="Review steps" className="flex w-full flex-col gap-1 desk:w-[240px] desk:flex-none">
          {WEEKLY_STEPS.map((t, i) => {
            const n = i + 1, st = n < step ? 'done' : n === step ? 'current' : 'next'
            return (
              <li key={t}>
                <button type="button" onClick={() => setStep(n)} aria-current={st === 'current' ? 'step' : undefined}
                  className={`flex min-h-touch w-full items-center gap-3 rounded-[10px] px-3 text-left text-section ${st === 'current' ? 'border border-line bg-surf font-semibold text-ink' : 'text-muted'}`}>
                  <span className={`flex h-[26px] w-[26px] flex-none items-center justify-center rounded-full text-caption ${st === 'done' ? 'bg-tint text-pri-text' : st === 'current' ? 'bg-pri text-on-pri' : 'box-border border-[1.5px] border-line'}`}>{st === 'done' ? <Icon name="check" size={14} stroke={2.6} /> : n}</span>
                  {t}
                </button>
              </li>
            )
          })}
        </ol>
        <section className="flex min-w-0 max-w-[760px] flex-[1_1_480px] flex-col gap-6 rounded-feature border border-line bg-surf p-5 desk:p-8">
          {step === 1 && <WeeklyInbox />}
          {step === 2 && <WeeklyCalendar today={today} />}
          {step === 3 && <WeeklyMetricsStep week={wk} now={now} />}
          {step === 4 && <WeeklyProjects />}
          {step === 5 && <WeeklyPeople today={today} />}
          {step === 6 && <div className="flex flex-col gap-2"><h2 className="text-[24px] font-bold">Summary</h2><p className="text-section leading-[1.5] text-muted">Your week is reviewed. Metrics, projects and people are saved for the Dashboard.</p></div>}
          <div className="flex flex-wrap justify-between gap-3 pt-2">
            <button type="button" disabled={step === 1} onClick={() => setStep(step - 1)} className={`h-12 rounded-control border border-line px-5 text-section font-semibold text-ink ${step === 1 ? 'opacity-40' : ''}`}>Back</button>
            <button type="button" onClick={next} className="h-12 rounded-control bg-pri px-6 text-section font-semibold text-on-pri">{step === 6 ? 'Finish review' : `Next: ${WEEKLY_STEPS[step]}`}</button>
          </div>
        </section>
      </div>
    </Screen>
  )
}

const StepHead = ({ title, text }: { title: string; text: string }) => (
  <div className="flex flex-col gap-[6px]"><h2 className="text-[24px] font-bold">{title}</h2><p className="text-section leading-[1.5] text-muted">{text}</p></div>
)

function WeeklyInbox() {
  const items = useStore((s) => s.items)
  const inbox = view(items, 'inbox')
  return (
    <>
      <StepHead title="Inbox to zero" text={inbox.length ? `${inbox.length} item${inbox.length === 1 ? '' : 's'} waiting. Sort each into a task, a note or a project.` : 'Your inbox is empty.'} />
      {inbox.length > 0 && <Link to="/evening?step=1" className="inline-flex h-12 w-fit items-center rounded-control bg-pri px-6 text-section font-semibold text-on-pri">Clear the inbox</Link>}
    </>
  )
}

function WeeklyCalendar({ today }: { today: string }) {
  const connected = useStore((s) => s.calendarConnected)
  return (
    <>
      <StepHead title="Past and next week" text={`${shortDay(weekStart(today))} to ${shortDay(addDays(weekStart(today), 13))}`} />
      {!connected && <div className="flex items-center justify-between gap-3 rounded-card border border-line px-4 py-[14px]"><span className="text-small leading-[1.4]">Couldn’t reach Google Calendar. Your outcomes still work.</span><Link to="/settings" className="flex h-touch items-center whitespace-nowrap rounded-[10px] border border-line px-[14px] text-small font-semibold text-ink">Settings</Link></div>}
    </>
  )
}

function WeeklyMetricsStep({ week, now }: { week: string; now: Date }) {
  const d = useDomains(now)
  const manual = useStore((s) => s.weekly[week])
  const setWeekly = useStore((s) => s.setWeekly)
  const auto: { id: DomainId; what: string }[] = [{ id: 'body', what: 'Nights with 7h+ sleep' }, { id: 'mind', what: 'Learning hours' }, { id: 'work', what: 'Deep-work hours' }, { id: 'play', what: 'Rest hours' }, { id: 'meaning', what: 'Hours on charter' }]
  const valueText = (id: DomainId) => { const v = d.values[id]; return v === null ? '—' : id === 'body' ? `${v} nights` : `${v} h` }
  const num = (v: string) => (v.trim() === '' ? null : /^\d+(\.\d+)?$/.test(v.trim()) ? Number(v) : undefined)
  const field = (id: string, label: string, key: 'savedPct' | 'contacted' | 'overdue', ph: string, target: string, auto?: number | null) => (
    <div className="flex flex-[1_1_180px] flex-col gap-[6px]">
      <label htmlFor={id} className="text-small font-semibold">{label}</label>
      <input id={id} type="text" inputMode="numeric" placeholder={ph} defaultValue={manual?.[key] ?? auto ?? ''} onChange={(e) => { const n = num(e.target.value); if (n !== undefined) setWeekly(week, { [key]: n }) }} className="h-touch rounded-[10px] border border-field bg-bg px-3 text-section text-ink" />
      <span className="text-caption text-muted">{target}</span>
    </div>
  )
  return (
    <>
      <StepHead title="Weekly metrics" text="Hours come from your Google Calendar and sleep from your evening check-ins. Check them, then add the three that aren’t on a calendar." />
      <div className="flex flex-col">
        <h3 className="mb-[6px] text-caption font-semibold text-muted">From your calendar and check-ins</h3>
        {auto.map((a) => {
          const dom = DOMAINS.find((x) => x.id === a.id)!
          return (
            <div key={a.id} className="flex min-h-14 items-center gap-3 border-b border-line">
              <Dot color={dom.color} />
              <span className="flex flex-1 flex-col"><span className="text-section font-semibold">{dom.name}</span><span className="text-caption text-muted">{a.what}</span></span>
              {a.id === 'body' ? <span className="tabular text-section font-semibold">{valueText(a.id)}</span> : (
                <><label htmlFor={`w-${a.id}`} className="sr-only-text">{dom.name} hours</label>
                <input id={`w-${a.id}`} type="text" inputMode="decimal" defaultValue={manual?.[a.id as 'mind'] ?? ''} placeholder="h" onChange={(e) => { const n = num(e.target.value); if (n !== undefined) setWeekly(week, { [a.id]: n }) }} className="tabular h-10 w-16 rounded-[8px] border border-field bg-bg px-2 text-right text-section font-semibold text-ink" /></>
              )}
              <span className="w-[92px] text-caption text-muted">Target {dom.target}{dom.unit === 'h' ? ' h' : ''}</span>
            </div>
          )
        })}
      </div>
      <div className="flex flex-col gap-[14px]">
        <h3 className="text-caption font-semibold text-muted">Add by hand</h3>
        <div className="flex flex-wrap gap-4">
          {field('money', 'Money · saved this month', 'savedPct', 'e.g. 18%', 'Target 20%', d.values.money)}
          {field('people', 'Relationships · people contacted', 'contacted', 'e.g. 2', 'Target 3', d.values.relationships)}
          {field('admin', 'Home · overdue admin items', 'overdue', 'e.g. 0', 'Target 0')}
        </div>
      </div>
    </>
  )
}

function WeeklyProjects() {
  const ps = byStatus(useStore((s) => s.projects), 'active')
  return (
    <>
      <StepHead title="Projects" text="Is each outcome still right, and is the next action clear?" />
      {ps.length === 0 ? <EmptyLine>No active projects.</EmptyLine> : ps.map((p) => (
        <Link key={p.id} to={`/projects/${p.id}`} className="flex flex-col gap-[3px] rounded-card border border-line px-4 py-[14px] text-ink"><span className="text-section font-semibold">{p.title}</span><span className="text-caption text-muted">{p.next ? `Next: ${p.next}` : 'No next action yet'}</span></Link>
      ))}
    </>
  )
}

function WeeklyPeople({ today }: { today: string }) {
  const ps = useStore((s) => s.people).filter((p) => isDue(p, today))
  const mark = useStore((s) => s.markContacted)
  return (
    <>
      <StepHead title="People to contact" text="Due by their rhythm. Reach out this week or mark them contacted." />
      {ps.length === 0 ? <EmptyLine>Everyone is up to date.</EmptyLine> : (
        <ul className="rounded-card border border-line [&>li:not(:last-child)]:border-b [&>li]:border-line">
          {ps.map((p) => <li key={p.id} className="flex min-h-[68px] items-center gap-3 py-[10px] pl-[14px] pr-3"><span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-tint text-small font-bold text-pri-text">{initials(p.name)}</span><span className="flex flex-1 flex-col"><span className="text-body font-semibold">{p.name}</span><span className="text-caption text-muted">{metaLine(p, today)}</span></span><button type="button" onClick={() => mark(p.id)} className="h-touch rounded-[10px] border border-line bg-bg px-[14px] text-small font-semibold text-ink">Contacted</button></li>)}
        </ul>
      )}
    </>
  )
}

/* ---------------- Monthly scoring ---------------- */

/** Boards: “Monthly domain scoring”, “Monthly scoring · desktop”. */
export function MonthlyReview() {
  const now = useNow()
  const d = useDomains(now)
  const month = d.month
  const scores = useStore((s) => s.scores[month] ?? NONE)
  const prev = useStore((s) => s.scores[prevMonth(month)] ?? NONE)
  const setScore = useStore((s) => s.setScore)
  const focus = useStore((s) => s.focus)
  const navigate = useNavigate()
  const [i, setI] = useState(0)
  const summary = i >= DOMAINS.length
  const dom = DOMAINS[Math.min(i, 7)]
  const tile = d.tiles.find((t) => t.id === dom.id)!
  const cur = scores[dom.id] ?? null
  const label = summary ? 'All 8 domains scored' : `Domain ${i + 1} of 8`
  return (
    <FlowScreen barTitle={`Monthly review · ${monthName(month)}`} close={() => navigate('/reviews')}
      bottom={<div className="flex gap-[10px]"><TextButton className="flex-1 border border-line" disabled={i === 0} onClick={() => setI(i - 1)}>Back</TextButton><PrimaryButton className="flex-[2]" onClick={() => (summary ? navigate('/reviews') : setI(i + 1))}>{summary ? 'Finish review' : i === 7 ? 'See summary' : `Next: ${DOMAINS[i + 1].name}`}</PrimaryButton></div>}>
      <StepProgress label={label} steps={8} at={summary ? 8 : i + 1} />
      {!summary ? (
        <>
          <section className="flex flex-col gap-[14px] px-5 pt-7">
            <div className="flex items-center gap-[10px]"><Dot color={dom.color} size={14} /><h2 className="text-display font-bold">{dom.name}</h2>{focus === dom.id && <span className="rounded-full bg-tint px-[10px] py-1 text-[12px] font-semibold text-pri-text">Focus domain</span>}</div>
            <div className="flex flex-col gap-1 rounded-card border border-line bg-surf p-4">
              <p className="text-caption text-muted">This week</p>
              <p className="text-[18px] font-semibold">{tile.hasValue ? metricLine(dom.id, tile.value!) : 'No data this month'}</p>
              <p className="text-small text-muted">{tile.target}{prev[dom.id] ? ` · last month you scored ${prev[dom.id]}` : ''}</p>
            </div>
          </section>
          <section className="flex flex-col gap-3 px-4 pt-6">
            <h2 className="px-1 text-heading font-semibold">How did {dom.name} go this month?</h2>
            <div role="radiogroup" aria-label="Score from 1 to 5" className="grid grid-cols-5 gap-[6px]"
              onKeyDown={(e) => { const n = nextIndex(Math.max(0, (cur ?? 1) - 1), 5, e.key); if (n === null) return; e.preventDefault(); setScore(month, dom.id, n + 1); (e.currentTarget.children[n] as HTMLElement)?.focus() }}>
              {SCORE_WORDS.map((w, k) => {
                const on = cur === k + 1
                return (
                  <button key={w} type="button" role="radio" aria-checked={on} tabIndex={(cur ?? 1) === k + 1 ? 0 : -1} onClick={() => setScore(month, dom.id, k + 1)}
                    className={`flex h-[72px] flex-col items-center justify-center gap-1 rounded-button border-[1.5px] ${on ? 'border-pri bg-pri text-on-pri' : 'border-line bg-surf text-ink'}`}>
                    <span className="text-[22px] font-bold">{k + 1}</span><span className="text-micro font-medium">{w}</span>
                  </button>
                )
              })}
            </div>
          </section>
        </>
      ) : (
        <section className="flex flex-col gap-[6px] px-4 pt-6">
          <h2 className="mx-1 mb-[10px] text-question font-bold">{monthName(month)} at a glance</h2>
          {DOMAINS.map((x) => {
            const s = scores[x.id] ?? null
            return (
              <div key={x.id} className={`flex min-h-[52px] items-center gap-3 rounded-control border bg-surf px-[14px] ${focus === x.id ? 'border-pri' : 'border-line'}`}>
                <Dot color={x.color} /><span className="w-[108px] text-section font-semibold">{x.name}</span>
                <ScoreBar score={s} color={x.color} label={`${x.name}: ${s ?? 'not scored'} of 5, last month ${prev[x.id] ?? 'none'}`} />
                <span className="w-[70px] text-right text-caption text-muted"><strong className="text-section text-ink">{s ?? '–'}</strong> · was {prev[x.id] ?? '–'}</span>
              </div>
            )
          })}
        </section>
      )}
    </FlowScreen>
  )
}

/* ---------------- Quarterly review ---------------- */

const Q_STEPS = ['Look back', 'Focus', 'Outcomes', 'Stop doing']

/** Board: “Quarterly review”. */
export function QuarterlyReview() {
  const now = useNow()
  const today = dayKey(now)
  const navigate = useNavigate()
  const last = useStore((s) => s.quarterOutcomes)
  const focus0 = useStore((s) => s.focus)
  const lastScores = useStore((s) => s.scores[prevMonth(monthKey(today))] ?? NONE)
  const save = useStore((s) => s.saveQuarter)
  const [step, setStep] = useState(1)
  const [look, setLook] = useState<Record<string, string>>({})
  const [focus, setFocus] = useState<DomainId>(focus0 ?? 'work')
  const [outs, setOuts] = useState(['', '', ''])
  const [stop, setStop] = useState(['', '', ''])
  const next = () => { if (step === 4) save(quarterOf(today), { look, focus, outcomes: outs, stop }); setStep(step + 1) }
  const n = outs.filter((o) => o.trim()).length
  return (
    <FlowScreen barTitle="Quarterly review" close={() => navigate('/reviews')}
      bottom={step <= 4 ? <div className="flex gap-[10px]"><TextButton className="flex-1" disabled={step === 1} onClick={() => setStep(step - 1)}>Back</TextButton><PrimaryButton className="flex-[2]" onClick={next}>{step === 4 ? 'Finish' : 'Next'}</PrimaryButton></div> : <PrimaryButton onClick={() => navigate('/reviews')}>Back to Reviews</PrimaryButton>}>
      {step <= 4 && <StepProgress label={`Step ${step} of 4 · ${Q_STEPS[step - 1]}`} steps={4} at={step} />}
      {step === 1 && (<>
        <Intro title="How did last quarter go?" text="No score, just an honest look. It shapes what you choose next." top="pt-7" />
        <div className="flex flex-col gap-[10px] px-4 pt-5">
          {last.length === 0 ? <EmptyLine>No outcomes from last quarter yet.</EmptyLine> : last.map((t) => (
            <div key={t} className="flex flex-col gap-[10px] rounded-card border border-line bg-surf px-4 py-[14px]"><p className="text-body font-semibold">{t}</p>
              <Chips label={`How did it go: ${t}`} options={['Achieved', 'Partly', 'Not yet'].map((x) => ({ id: x, label: x }))} value={look[t] ?? null} onChange={(v) => setLook({ ...look, [t]: v })} /></div>
          ))}
        </div>
      </>)}
      {step === 2 && (<>
        <Intro title="Pick one focus domain" text="The one area that gets extra attention for the next three months. It is highlighted on your Dashboard." top="pt-7" />
        <div role="radiogroup" aria-label="Focus domain" className="flex flex-col gap-2 px-4 pt-5">
          {DOMAINS.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={focus === x.id} onClick={() => setFocus(x.id)} className={`flex min-h-[52px] items-center gap-3 rounded-button border-[1.5px] px-4 text-left ${focus === x.id ? 'border-pri bg-tint' : 'border-line bg-surf'}`}>
              <Dot color={x.color} /><span className="flex-1 text-body font-semibold">{x.name}</span><span className="text-caption text-muted">{lastScores[x.id] ? `Last month ${lastScores[x.id]} of 5` : 'Not scored yet'}</span>
            </button>
          ))}
        </div>
      </>)}
      {step === 3 && (<>
        <Intro title="Three outcomes for the next quarter" text="Each clear enough that at the quarter’s end you would know whether it happened." top="pt-7" />
        <div className="flex flex-col gap-[10px] px-4 pt-5">
          {outs.map((o, k) => <div key={k} className="flex items-center gap-[10px]"><span aria-hidden="true" className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-full bg-seg text-caption font-bold">{k + 1}</span><label htmlFor={`q${k}`} className="sr-only-text">Outcome {k + 1}</label><input id={`q${k}`} type="text" value={o} onChange={(e) => setOuts(outs.map((x, j) => (j === k ? e.target.value : x)))} placeholder={['e.g. Q1 plan approved by 15 January', 'e.g. 20,000 kr saved', 'e.g. Ran 3 times a week for 10 weeks'][k]} className={INPUT} /></div>)}
          <p className="text-caption leading-[1.45] text-muted">Fewer is fine. Each outcome can become a project.</p>
        </div>
      </>)}
      {step === 4 && (<>
        <Intro title="What will you stop doing?" text="Stopping makes room for the outcomes. Up to three things." top="pt-7" />
        <div className="flex flex-col gap-[10px] px-4 pt-5">
          {stop.map((o, k) => <div key={k}><label htmlFor={`st${k}`} className="sr-only-text">Stop doing {k + 1}</label><input id={`st${k}`} type="text" value={o} onChange={(e) => setStop(stop.map((x, j) => (j === k ? e.target.value : x)))} placeholder={['e.g. Saying yes to every meeting', 'e.g. Checking email before 9:00', 'e.g. Weekend work'][k]} className={INPUT} /></div>)}
        </div>
      </>)}
      {step === 5 && <DoneMark title="Quarter set." text={`Focus: ${DOMAINS.find((x) => x.id === focus)!.name}. ${n === 1 ? '1 outcome' : `${n} outcomes`}. Your next quarterly review is on ${dayWithWeekday(nextQuarterly(addDays(today, 1)))}.`} />}
    </FlowScreen>
  )
}

/* ---------------- Year in review ---------------- */

const Y_STEPS = ['Scores', 'Reflect', 'Values', 'Theme']

/** Board: “Year in review”. */
export function YearReview() {
  const now = useNow()
  const year = String(now.getFullYear())
  const navigate = useNavigate()
  const scores = useStore((s) => s.scores)
  const charter = useStore((s) => s.charter)
  const save = useStore((s) => s.saveYear)
  const [step, setStep] = useState(1)
  const [well, setWell] = useState('')
  const [leave, setLeave] = useState('')
  const [keep, setKeep] = useState<Record<string, string>>({})
  const [theme, setTheme] = useState('')
  const months = Object.keys(scores).filter((m) => m.startsWith(year)).sort()
  const first = months[0], lastM = months[months.length - 1]
  const trend = (a?: number, b?: number) => (a === undefined || b === undefined ? '' : b > a ? `up ${b - a}` : b < a ? `down ${a - b}` : 'same')
  const values = charter.values.filter(Boolean)
  const next = () => { if (step === 4) save(year, { well, leave, keep, theme }); setStep(step + 1) }
  return (
    <FlowScreen barTitle="Year in review" close={() => navigate('/reviews')}
      bottom={step <= 4 ? <div className="flex gap-[10px]"><TextButton className="flex-1" disabled={step === 1} onClick={() => setStep(step - 1)}>Back</TextButton><PrimaryButton className="flex-[2]" onClick={next}>{step === 4 ? 'Finish' : 'Next'}</PrimaryButton></div>
        : <div className="flex flex-col gap-1"><PrimaryButton onClick={() => navigate('/charter')}>See your charter</PrimaryButton><TextButton className="h-touch" onClick={() => navigate('/reviews')}>Back to Reviews</TextButton></div>}>
      {step <= 4 && <StepProgress label={`Step ${step} of 4 · ${Y_STEPS[step - 1]}`} steps={4} at={step} />}
      {step === 1 && (<>
        <Intro title={`${year} at a glance`} text={first ? `Monthly scores from ${monthName(first)} to ${monthName(lastM)}. A look back, not a verdict.` : 'Monthly scores appear here once you have scored a month.'} top="pt-7" />
        {first && <div className="px-4 pt-5"><ul aria-label="Domain scores over the year" className="rounded-card border border-line bg-surf [&>li:not(:last-child)]:border-b [&>li]:border-line">
          {DOMAINS.map((x) => { const a = scores[first]?.[x.id], b = scores[lastM]?.[x.id]; return (
            <li key={x.id} className="flex min-h-12 items-center gap-3 px-4"><Dot color={x.color} /><span className="flex-1 text-section font-semibold">{x.name}</span><span className="tabular text-small">{a ?? '–'} → {b ?? '–'}</span><span className="w-14 text-right text-caption text-muted">{trend(a, b)}</span></li>
          ) })}
        </ul></div>}
      </>)}
      {step === 2 && (<>
        <Intro title="What stood out?" text="A few lines each. You will see them again next December." top="pt-7" />
        <div className="flex flex-col gap-4 px-4 pt-5">
          <Field id="well" label="What went well this year?"><textarea id="well" rows={4} value={well} onChange={(e) => setWell(e.target.value)} placeholder="e.g. Ran my first half marathon" className={AREA} /></Field>
          <Field id="leave" label="What do you want to leave behind?"><textarea id="leave" rows={4} value={leave} onChange={(e) => setLeave(e.target.value)} placeholder="e.g. Working most weekends" className={AREA} /></Field>
        </div>
      </>)}
      {step === 3 && (<>
        <Intro title="Do your values still hold?" text="Keep what still guides you. Anything marked Change opens in your charter." top="pt-7" />
        <div className="flex flex-col gap-2 px-4 pt-5">
          {values.length === 0 ? <EmptyLine>Your charter has no values yet.</EmptyLine> : values.map((v) => (
            <div key={v} className="flex items-center justify-between gap-3 rounded-card border border-line bg-surf px-4 py-3"><span className="text-body font-semibold">{v}</span>
              <Chips label={`Keep or change ${v}`} wrap={false} options={['Keep', 'Change'].map((x) => ({ id: x, label: x }))} value={keep[v] ?? 'Keep'} onChange={(x) => setKeep({ ...keep, [v]: x })} /></div>
          ))}
        </div>
      </>)}
      {step === 4 && (<>
        <Intro title={`A theme for ${Number(year) + 1}`} text="One short line that helps you choose when things compete." top="pt-7" />
        <div className="flex flex-col gap-3 px-4 pt-5">
          {charter.theme && <div className="flex flex-col gap-[2px] rounded-button bg-seg px-4 py-[14px]"><span className="text-caption text-muted">{year}</span><span className="text-body font-semibold">{charter.theme}</span></div>}
          <Field id="theme" label={`Theme for ${Number(year) + 1}`}><input id="theme" type="text" value={theme} onChange={(e) => setTheme(e.target.value)} placeholder="e.g. Strong body, quiet mind" className={INPUT} /></Field>
        </div>
      </>)}
      {step === 5 && <DoneMark title="Your new year is set." text={`${theme.trim() ? `Theme for ${Number(year) + 1}: “${theme.trim()}”.` : 'No theme yet; you can add one in your charter.'} Your charter is updated; values marked Change are waiting there.`} />}
    </FlowScreen>
  )
}
