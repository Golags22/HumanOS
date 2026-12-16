import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FlowScreen } from '../layout/Screen'
import { DoneMark, INPUT, Intro, PrimaryButton, SecondaryButton, StepProgress, TextButton } from '../components/kit'
import { Icon, type IconName } from '../icons'
import { nextIndex } from '../../logic/roving'
import { useStore } from '../../logic/store'
import { useNow } from '../../logic/hooks'
import { dayKey } from '../../logic/time'
import { view } from '../../logic/inbox'
import { capturedLabel } from '../../logic/time'
import { clampSleep, lastSleep, MANY_ITEMS, sleepLabel, tallyLine, SLEEP_STEP } from '../../logic/evening'
import { MOOD_WORDS } from '../../logic/catalog'

const STEP_NAMES = ['Inbox', 'Sleep', 'Mood', 'Tomorrow']
const NEXT_LABEL = ['Next: sleep', 'Next: mood', 'Next: tomorrow', 'Finish']

/** Evening check-in: inbox, sleep, mood, tomorrow’s first action, done. Boards: “Evening check-in · step 1/2/3–4”. */
export function Evening() {
  const now = useNow()
  const today = dayKey(now)
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const items = useStore((s) => s.items)
  const logs = useStore((s) => s.evening)
  const setEvening = useStore((s) => s.setEvening)
  const inbox = useMemo(() => view(items, 'inbox'), [items])
  const startStep = inbox.length === 0 ? 2 : 1 // an empty inbox skips step 1
  const step = Number(params.get('step') ?? startStep)
  const go = (n: number) => setParams({ step: String(n) }, { replace: true })
  const log = logs[today]
  const close = () => navigate('/')

  const next = () => {
    if (step === 4) setEvening(today, { done: true })
    go(step + 1)
  }

  return (
    <FlowScreen barTitle="Evening check-in" close={close}
      bottom={step <= 4 ? (
        <div className="flex gap-[10px]"><TextButton className="flex-1" onClick={() => go(step + 1)}>Skip</TextButton><PrimaryButton className="flex-[2]" onClick={next}>{NEXT_LABEL[step - 1]}</PrimaryButton></div>
      ) : <PrimaryButton onClick={close}>Close</PrimaryButton>}>
      {step <= 4 && <StepProgress label={`Step ${step} of 4 · ${STEP_NAMES[step - 1]}`} steps={4} at={step} />}
      {step === 1 && <ClearInbox />}
      {step === 2 && <Sleep today={today} value={log?.sleepH ?? lastSleep(logs, today) ?? 7} last={lastSleep(logs, today)} />}
      {step === 3 && <Mood today={today} value={log?.mood ?? null} />}
      {step === 4 && <FirstAction today={today} value={log?.firstAction ?? ''} />}
      {step >= 5 && <DoneMark title="That’s it. Rest well." text={`Tomorrow starts with: ${log?.firstAction || 'your first outcome, picked in the morning'}`} />}
    </FlowScreen>
  )
}

function ClearInbox() {
  const now = useNow()
  const items = useStore((s) => s.items)
  const sortItem = useStore((s) => s.sortItem)
  const removeItem = useStore((s) => s.removeItem)
  const navigate = useNavigate()
  // The queue is fixed when the step opens; “Leave for later” moves past an item without changing it.
  const [queue] = useState(() => view(items, 'inbox').map((i) => i.id))
  const [left, setLeft] = useState<string[]>([])
  const [tally, setTally] = useState<Record<string, number>>({})
  const pending = queue.filter((id) => !left.includes(id) && items.some((i) => i.id === id && i.kind === 'inbox'))
  const cur = items.find((i) => i.id === pending[0])
  const handled = queue.length - pending.length
  const many = queue.length > MANY_ITEMS
  const count = (k: string) => setTally((t) => ({ ...t, [k]: (t[k] ?? 0) + 1 }))
  const act = (k: string, fn: () => void) => () => { fn(); count(k) }
  const ACTIONS: { k: string; label: string; icon: IconName; fn: () => void }[] = cur ? [
    { k: 'task', label: 'Task', icon: 'plan', fn: () => sortItem(cur.id, 'task') },
    { k: 'note', label: 'Note', icon: 'charter', fn: () => sortItem(cur.id, 'note') },
    { k: 'project', label: 'Project', icon: 'projects', fn: () => navigate(`/projects/new?from=${cur.id}&back=evening`) },
    { k: 'done', label: 'Done', icon: 'today', fn: () => removeItem(cur.id) },
  ] : []
  return (
    <>
      <Intro title="Clear your inbox" text={many ? `${queue.length} items. Clear a few now, the rest in your weekly review.` : 'Decide what each one is. Skip any you’re unsure about.'} />
      {cur ? (
        <>
          <section aria-live="polite" className="mx-4 mt-5 flex flex-col gap-[14px] rounded-feature border border-line bg-surf p-18">
            <div className="flex flex-col gap-1">
              <p className="text-caption text-muted">Item {handled + 1} of {queue.length} · {capturedLabel(cur.createdAt, now).replace(/^Today/, 'today').replace(/^Yesterday/, 'yesterday')}</p>
              <p className="text-title font-semibold leading-[1.3]">{cur.title}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ACTIONS.map((a) => (
                <button key={a.k} type="button" onClick={act(a.k, a.fn)} className="flex min-h-14 items-center justify-center gap-2 rounded-button border border-line bg-bg text-section font-semibold text-ink">
                  <Icon name={a.icon} size={18} />{a.label}
                </button>
              ))}
            </div>
            <div className="flex justify-between">
              <button type="button" onClick={act('deleted', () => removeItem(cur.id))} className="h-touch px-2 text-section font-semibold text-muted">Delete</button>
              <button type="button" onClick={act('later', () => setLeft([...left, cur.id]))} className="h-touch px-2 text-section font-semibold text-muted">Leave for later</button>
            </div>
          </section>
          {many && <div className="px-4 pt-3"><SecondaryButton onClick={() => { setTally((t) => ({ ...t, later: (t.later ?? 0) + pending.length })); setLeft([...left, ...pending]) }}>Leave the rest for the weekly review</SecondaryButton></div>}
        </>
      ) : (
        <section role="status" className="mx-4 mt-5 flex flex-col items-center gap-[10px] rounded-feature border border-line bg-surf px-18 py-7 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-tint text-pri-text"><Icon name="check" size={26} stroke={2.4} /></span>
          <p className="text-title font-bold">Inbox clear.</p>
          <p className="text-small text-muted">{tallyLine(tally)}</p>
        </section>
      )}
    </>
  )
}

function Sleep({ today, value, last }: { today: string; value: number; last: number | null }) {
  const setEvening = useStore((s) => s.setEvening)
  const set = (h: number) => setEvening(today, { sleepH: clampSleep(h) })
  const ROUND = 'flex h-14 w-14 items-center justify-center rounded-full border border-line bg-surf text-ink'
  return (
    <>
      <Intro title="How long did you sleep last night?" text={last !== null ? `Your last entry was ${sleepLabel(last)}. A rough guess is fine.` : 'A rough guess is fine.'} top="pt-10" />
      <div className="flex items-center justify-between px-5 pt-12">
        <button type="button" aria-label="Half an hour less" onClick={() => set(value - SLEEP_STEP)} className={ROUND}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14" /></svg></button>
        <p aria-live="polite" className="tabular text-[40px] font-bold tracking-[-0.02em]">{sleepLabel(value)}</p>
        <button type="button" aria-label="Half an hour more" onClick={() => set(value + SLEEP_STEP)} className={ROUND}><Icon name="plus" stroke={2} /></button>
      </div>
      <div className="flex justify-center gap-[10px] px-5 pt-7">
        {[6, 7, 8].map((h) => (
          <button key={h} type="button" aria-pressed={value === h} onClick={() => set(h)} className={`h-touch min-w-[76px] rounded-full border-[1.5px] text-section font-semibold ${value === h ? 'border-pri bg-tint text-pri-text' : 'border-line bg-surf text-ink'}`}>{h} h</button>
        ))}
      </div>
    </>
  )
}

function Mood({ today, value }: { today: string; value: number | null }) {
  const setEvening = useStore((s) => s.setEvening)
  return (
    <>
      <Intro title="How was today, overall?" text="No right answer. It helps you spot patterns later." top="pt-9" />
      <div role="radiogroup" aria-label="Mood" className="flex flex-col gap-2 px-4 pt-6"
        onKeyDown={(e) => { const n = nextIndex(Math.max(0, (value ?? 1) - 1), 5, e.key); if (n === null) return; e.preventDefault(); setEvening(today, { mood: n + 1 }); (e.currentTarget.children[n] as HTMLElement)?.focus() }}>
        {MOOD_WORDS.map((w, i) => {
          const on = value === i + 1
          return (
            <button key={w} type="button" role="radio" aria-checked={on} tabIndex={(value ?? 1) === i + 1 ? 0 : -1} onClick={() => setEvening(today, { mood: i + 1 })}
              className={`flex h-14 items-center gap-[14px] rounded-button border-[1.5px] px-4 text-left ${on ? 'border-pri bg-tint' : 'border-line bg-surf'}`}>
              <span className={`flex h-[30px] w-[30px] items-center justify-center rounded-full text-small font-bold ${on ? 'bg-pri text-on-pri' : 'bg-line text-ink'}`}>{i + 1}</span>
              <span className="text-body font-semibold">{w}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}

function FirstAction({ today, value }: { today: string; value: string }) {
  const setEvening = useStore((s) => s.setEvening)
  const items = useStore((s) => s.items)
  const tasks = view(items, 'task').map((t) => t.title).slice(0, 3)
  return (
    <>
      <Intro title="What will you do first tomorrow?" text="One small, clear action. It becomes your first outcome in the morning." top="pt-9" />
      <div className="flex flex-col gap-2 px-4 pt-5">
        <label htmlFor="first" className="sr-only-text">First action tomorrow</label>
        <input id="first" type="text" value={value} onChange={(e) => setEvening(today, { firstAction: e.target.value })} placeholder="e.g. Call the bank at 9:00" className={`${INPUT} !border-2 !border-pri`} />
        {tasks.length > 0 && <p className="mx-1 mt-2 text-caption font-semibold text-muted">From your tasks</p>}
        {tasks.map((t) => (
          <button key={t} type="button" onClick={() => setEvening(today, { firstAction: t })} className="min-h-12 rounded-control border border-line bg-surf px-[14px] text-left text-section text-ink">{t}</button>
        ))}
      </div>
    </>
  )
}
