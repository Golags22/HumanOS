import { useState } from 'react'
import { askToNotify, connectCalendar, notifyState, syncNow, type NotifyState } from '../../logic/background'
import { calendarAvailable, disconnect } from '../../logic/google'
import { Link, useNavigate } from 'react-router-dom'
import { FlowScreen, Screen } from '../layout/Screen'
import { AREA, Caps, Chips, EmptyLine, Field, INPUT, PrimaryButton, SecondaryLink, Switch, TextButton } from '../components/kit'
import { useStore } from '../../logic/store'
import { useNow, useTheme } from '../../logic/hooks'
import { dayKey } from '../../logic/time'
import { STANDARD_RULES, REMINDERS, GOOGLE_COLOURS, DOMAINS, type DomainId } from '../../logic/catalog'
import { planView } from '../../logic/plan'
import type { ThemePref } from '../../logic/types'

/* ---------------- Rules ---------------- */

/** Board: “Rules”. Rules 3–9 are placeholders until the framework’s text arrives. */
export function Rules() {
  const off = useStore((s) => s.rulesOff)
  const toggle = useStore((s) => s.toggleRule)
  const own = useStore((s) => s.ownRules)
  const wake = useStore((s) => s.wake)
  const card = (id: string, title: string, text: string) => (
    <div key={id} className="flex items-center gap-3 rounded-card border border-line bg-surf py-3 pl-4 pr-2">
      <span className="flex flex-1 flex-col gap-[2px]"><span className="text-section font-semibold">{title}</span><span className="text-caption leading-[1.4] text-muted">{text}</span></span>
      <Switch on={!off[id]} label={title} onToggle={() => toggle(id)} />
    </div>
  )
  return (
    <Screen title="Rules" sub="Your firewall" back={{ to: '/more', label: 'Back to More' }}>
      <div className="desk:max-w-[760px]">
        <p className="px-5 pt-2 text-section leading-[1.45] text-muted desk:px-0 desk:pt-0">Decisions made once, so you don’t remake them every day.</p>
        <section className="flex flex-col gap-2 px-4 pt-4 desk:px-0">
          <h2 className="px-1 text-section font-semibold desk:px-0">Standard rules</h2>
          {STANDARD_RULES.map((r) => card(r.id, r.title, r.id === 'wake' ? `Up at ${wake}, weekends too.` : r.text))}
        </section>
        <section className="flex flex-col gap-2 px-4 pt-5 desk:px-0">
          <h2 className="px-1 text-section font-semibold desk:px-0">Your own rules</h2>
          {own.map((r) => card(r.id, r.title, [r.why, r.when].filter(Boolean).join(' · ')))}
          <div className="flex flex-col items-center gap-[10px] rounded-card border-[1.5px] border-dashed border-line px-4 py-[18px] text-center">
            {own.length === 0 && <p className="text-small text-muted">Rules you write yourself appear here.</p>}
            <Link to="/rules/new" className="inline-flex h-touch items-center rounded-control bg-tint px-[18px] text-section font-semibold text-pri-text">Add your own rule</Link>
          </div>
        </section>
      </div>
    </Screen>
  )
}

/** Board: “Your own rule”. */
export function RuleForm() {
  const add = useStore((s) => s.addOwnRule)
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [why, setWhy] = useState('')
  const [when, setWhen] = useState('Always')
  const [review, setReview] = useState(true)
  const ok = title.trim() !== ''
  return (
    <FlowScreen barTitle="Your own rule" close={() => navigate('/rules')}
      bottom={<div className="flex gap-[10px]"><TextButton className="flex-1" onClick={() => navigate('/rules')}>Cancel</TextButton><PrimaryButton className="flex-[2]" disabled={!ok} onClick={() => { add({ title, why, when, review }); navigate('/rules') }}>Add rule</PrimaryButton></div>}>
      <div className="flex flex-col gap-[18px] px-5 pt-5">
        <p className="text-section leading-[1.5] text-muted">A rule is a decision made once. Keep it short enough to remember.</p>
        <Field id="rule" label="Rule"><input id="rule" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. No phone in the bedroom" className={INPUT} /></Field>
        <Field id="why" label="Why it helps" optional><textarea id="why" rows={2} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="e.g. I sleep better and wake up calmer" className={AREA} /></Field>
        <Field label="When does it apply?"><Chips label="When it applies" options={['Always', 'Weekdays', 'Weekends'].map((w) => ({ id: w, label: w }))} value={when} onChange={setWhen} /></Field>
        <div className="flex items-center gap-3 rounded-card border border-line bg-surf py-2 pl-4 pr-2">
          <span className="flex flex-1 flex-col gap-[1px]"><span className="text-section font-semibold">Check it in the weekly review</span><span className="text-caption text-muted">Asks if the rule still helps</span></span>
          <Switch on={review} label="Check it in the weekly review" onToggle={() => setReview(!review)} />
        </div>
      </div>
    </FlowScreen>
  )
}

/* ---------------- Charter ---------------- */

/** Board: “Charter”. */
export function Charter() {
  const year = useNow().getFullYear()
  const c = useStore((s) => s.charter)
  const empty = !c.theme && !c.statement && c.values.every((v) => !v)
  return (
    <Screen title="Charter" sub="Your kernel · changes rarely" back={{ to: '/more', label: 'Back to More' }}
      bottom={<div className="px-4 desk:max-w-[320px] desk:px-0"><SecondaryLink to="/charter/edit">Edit charter</SecondaryLink></div>}>
      <div className="flex flex-col gap-[10px] px-4 pt-4 desk:max-w-[760px] desk:px-0 desk:pt-0">
        {empty ? <EmptyLine>Your charter is not written yet. Week 4 of your 30-day plan walks you through it.</EmptyLine> : (
          <>
            {c.theme && <div className="flex flex-col gap-[6px] rounded-feature bg-tint p-18"><p className="text-[12px] font-semibold text-pri-text">Theme for {year}</p><p className="text-[22px] font-bold leading-[1.25]">{c.theme}</p></div>}
            {c.statement && <div className="flex flex-col gap-2 rounded-card border border-line bg-surf p-4"><Caps>LIFE STATEMENT</Caps><p className="text-body leading-[1.5]">{c.statement}</p></div>}
            <div className="flex flex-col gap-[10px] rounded-card border border-line bg-surf p-4"><Caps>MY 5 VALUES</Caps>
              <ol className="flex flex-col gap-[6px]">{c.values.map((v, i) => v && <li key={i} className="flex min-h-8 items-center gap-3 text-body font-medium"><span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-seg text-caption font-bold">{i + 1}</span>{v}</li>)}</ol>
            </div>
            <div className="flex flex-col gap-[10px] rounded-card border border-line bg-surf p-4"><Caps>I SAY NO TO</Caps>
              <ul className="flex flex-col gap-2">{c.nos.filter(Boolean).map((n, i) => <li key={i} className="flex items-center gap-3 text-section"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12h8" /></svg>{n}</li>)}</ul>
            </div>
          </>
        )}
      </div>
    </Screen>
  )
}

/** Board: “Edit charter”. */
export function CharterEdit() {
  const year = useNow().getFullYear()
  const c = useStore((s) => s.charter)
  const save = useStore((s) => s.saveCharter)
  const navigate = useNavigate()
  const [f, setF] = useState(c)
  const ok = f.theme.trim() !== '' && f.statement.trim() !== ''
  const setList = (k: 'values' | 'nos', i: number, v: string) => setF({ ...f, [k]: f[k].map((x, j) => (j === i ? v : x)) })
  return (
    <FlowScreen barTitle="Edit charter" close={() => navigate('/charter')}
      bottom={<div className="flex gap-[10px]"><TextButton className="flex-1" onClick={() => navigate('/charter')}>Cancel</TextButton><PrimaryButton className="flex-[2]" disabled={!ok} onClick={() => { save({ ...f, nos: f.nos.filter((n, i) => n.trim() || i < 3) }); navigate('/charter') }}>Save charter</PrimaryButton></div>}>
      <div className="flex flex-col gap-[18px] px-5 pt-5">
        <p className="text-section leading-[1.5] text-muted">Your charter changes rarely. The year in review is the usual time to revisit it.</p>
        <Field id="theme" label={`Theme for ${year}`}><input id="theme" type="text" value={f.theme} onChange={(e) => setF({ ...f, theme: e.target.value })} placeholder="One short line" className={INPUT} /></Field>
        <Field id="stmt" label="Life statement"><textarea id="stmt" rows={3} value={f.statement} onChange={(e) => setF({ ...f, statement: e.target.value })} placeholder="One or two sentences on the life you are building" className={AREA} /></Field>
        <Field label="Your 5 values">
          <div className="flex flex-col gap-2">{f.values.map((v, i) => (
            <div key={i} className="flex items-center gap-[10px]"><span aria-hidden="true" className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-full bg-seg text-caption font-bold">{i + 1}</span><label htmlFor={`v${i}`} className="sr-only-text">Value {i + 1}</label><input id={`v${i}`} type="text" value={v} onChange={(e) => setList('values', i, e.target.value)} className={INPUT} /></div>
          ))}</div>
        </Field>
        <Field label="I say no to">
          <div className="flex flex-col gap-2">
            {f.nos.map((n, i) => <div key={i}><label htmlFor={`n${i}`} className="sr-only-text">Thing you say no to {i + 1}</label><input id={`n${i}`} type="text" value={n} onChange={(e) => setList('nos', i, e.target.value)} className={INPUT} /></div>)}
            <button type="button" onClick={() => setF({ ...f, nos: [...f.nos, ''] })} className="h-touch rounded-control border-[1.5px] border-dashed border-line text-section font-semibold text-pri-text">Add another</button>
          </div>
        </Field>
      </div>
    </FlowScreen>
  )
}

/* ---------------- 30-day plan ---------------- */

/** Board: “30-day plan”. */
export function Plan() {
  const now = useNow()
  const start = useStore((s) => s.planStart)
  const done = useStore((s) => s.planDone)
  const toggle = useStore((s) => s.togglePlanStep)
  const v = planView(start, dayKey(now), done)
  return (
    <Screen title="30-day plan" sub="Install Human OS, one layer a week" back={{ to: '/more', label: 'Back to More' }}>
      <div className="desk:max-w-[760px]">
        <div className="mx-4 mt-4 flex flex-col gap-[10px] rounded-card border border-line bg-surf p-18 desk:mx-0 desk:mt-0">
          <div className="flex items-baseline justify-between"><p className="text-heading font-semibold">Week {v.week} of 4</p><p className="text-small text-muted">{v.label}</p></div>
          <div role="img" aria-label={v.label} className="h-[10px] overflow-hidden rounded-[5px] bg-seg"><div className="h-[10px] rounded-[5px] bg-pri" style={{ width: `${v.pct}%` }} /></div>
          <p className="text-caption text-muted">One layer a week. New screens appear when their week starts.</p>
        </div>
        <div className="flex flex-col gap-[10px] px-4 pt-3 desk:px-0">
          {v.weeks.map((w) => (
            <section key={w.title} className="flex flex-col gap-[6px] rounded-card border border-line bg-surf px-4 py-[14px]">
              <div className="flex items-baseline justify-between gap-2"><h2 className="text-body font-semibold">{w.title}</h2><span className={`text-caption font-medium ${w.allDone ? 'text-pri-text' : 'text-muted'}`}>{w.status}</span></div>
              {w.items.map((it) => (
                <label key={it.key} className="flex min-h-touch cursor-pointer items-center gap-3 text-section">
                  <input type="checkbox" checked={it.done} onChange={() => toggle(it.key)} className="h-5 w-5 accent-[var(--primary)]" />
                  <span className={it.done ? 'text-muted' : ''}>{it.text}</span>
                </label>
              ))}
            </section>
          ))}
        </div>
      </div>
    </Screen>
  )
}

/* ---------------- Settings ---------------- */

/** Board: “Settings”. Calendar connection and real reminders arrive with milestone 5. */
export function Settings() {
  const pref = useStore((s) => s.themePref)
  const setPref = useStore((s) => s.setThemePref)
  const off = useStore((s) => s.remindersOff)
  const toggleReminder = useStore((s) => s.toggleReminder)
  const map = useStore((s) => s.calendarMap)
  const setColour = useStore((s) => s.setCalendarColour)
  const connected = useStore((s) => s.calendarConnected)
  const setConnected = useStore((s) => s.setCalendarConnected)
  const syncedAt = useStore((s) => s.calendarSyncedAt)
  const [cal, setCal] = useState<'idle' | 'busy' | 'failed'>('idle')
  const [perm, setPerm] = useState<NotifyState>(notifyState())
  const run = (f: () => Promise<void>) => { setCal('busy'); f().then(() => setCal('idle'), () => setCal('failed')) }
  const onReminder = (id: string) => {
    toggleReminder(id)
    if (off[id] && perm === 'default') void askToNotify().then(setPerm)
  }
  const syncedLine = syncedAt ? `Last synced ${new Date(syncedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}` : 'Not synced yet'
  const deleteAll = useStore((s) => s.deleteAll)
  const [confirm, setConfirm] = useState(false)
  useTheme()
  const exportData = () => {
    const raw = (() => { try { return localStorage.getItem('human-os-v1') ?? '{}' } catch { return '{}' } })()
    const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = `human-os-${dayKey(new Date())}.json`; a.click(); URL.revokeObjectURL(url)
  }
  const hourDomains = DOMAINS.filter((d) => d.source === 'calendar')
  const note = 'mx-1 text-caption leading-[1.45] text-muted desk:mx-0'
  return (
    <Screen title="Settings" sub="Theme, reminders, calendar, data" back={{ to: '/more', label: 'Back to More' }}>
      <div className="desk:max-w-[760px]">
        <section className="flex flex-col gap-2 px-4 pt-[18px] desk:px-0 desk:pt-0">
          <h2 className="px-1 text-section font-semibold desk:px-0">Appearance</h2>
          <Chips label="Theme" wrap={false} options={(['light', 'dark', 'system'] as ThemePref[]).map((t) => ({ id: t, label: t[0].toUpperCase() + t.slice(1) }))} value={pref} onChange={setPref} />
          <p className={note}>System follows your phone. The sun and moon button on each screen switches instantly.</p>
        </section>
        <section className="flex flex-col gap-2 px-4 pt-[18px] desk:px-0">
          <h2 className="px-1 text-section font-semibold desk:px-0">Reminders</h2>
          <ul className="rounded-card border border-line bg-surf [&>li:not(:last-child)]:border-b [&>li]:border-line">
            {REMINDERS.map((r) => (
              <li key={r.id} className="flex min-h-16 items-center gap-3 py-2 pl-4 pr-2">
                <span className="flex flex-1 flex-col gap-[1px]"><span className="text-body font-semibold">{r.name}</span><span className="text-caption text-muted">{r.what}</span></span>
                <span className={`tabular text-section font-semibold ${off[r.id] ? 'text-muted' : ''}`}>{r.time}</span>
                <Switch on={!off[r.id]} label={`${r.name} reminder at ${r.time}`} onToggle={() => onReminder(r.id)} />
              </li>
            ))}
          </ul>
          <p className={note}>Reminders never count days or mention a missed check-in. They arrive while Human OS is open, in a tab or as the installed app.</p>
          {perm === 'denied' && <p className={note}>Notifications are blocked for this site. Allow them in your browser’s site settings to get reminders.</p>}
          {perm === 'unsupported' && <p className={note}>This browser can’t show notifications. On iPhone, add Human OS to your Home Screen first.</p>}
          {perm === 'default' && REMINDERS.some((r) => !off[r.id]) && <button type="button" onClick={() => void askToNotify().then(setPerm)} className="mx-1 w-fit text-small font-semibold text-pri-text desk:mx-0">Allow notifications</button>}
        </section>
        <section className="flex flex-col gap-2 px-4 pt-[18px] desk:px-0">
          <h2 className="px-1 text-section font-semibold desk:px-0">Google Calendar</h2>
          <div className="flex items-center justify-between gap-3 rounded-card border border-line bg-surf px-4 py-[14px]">
            <span className="flex flex-col gap-[1px]"><span className="text-section font-semibold">{connected ? 'Connected, read-only' : 'Not connected'}</span><span role="status" className="text-caption text-muted">{cal === 'busy' ? 'Working…' : cal === 'failed' ? 'Couldn’t reach Google Calendar. Try again.' : connected ? syncedLine : 'Read-only. Hours count toward your domains.'}</span></span>
            {connected ? (
              <span className="flex gap-2">
                <button type="button" disabled={cal === 'busy'} onClick={() => run(syncNow)} className="h-touch rounded-[10px] border border-line px-[14px] text-small font-semibold text-ink">Sync now</button>
                <button type="button" onClick={() => { disconnect(); setConnected(false); setCal('idle') }} className="h-touch rounded-[10px] px-[10px] text-small font-semibold text-muted">Disconnect</button>
              </span>
            ) : (
              <button type="button" disabled={!calendarAvailable() || cal === 'busy'} onClick={() => run(connectCalendar)} className={`h-touch rounded-[10px] border border-line px-[14px] text-small font-semibold text-ink ${!calendarAvailable() ? 'opacity-45' : ''}`}>Connect</button>
            )}
          </div>
          {!calendarAvailable() && !connected && <p className={note}>Calendar connection isn’t set up for this copy of the app yet.</p>}
          <p className="mx-1 mt-2 text-small font-semibold desk:mx-0">Count events toward a domain by colour</p>
          <div className="flex flex-col rounded-card border border-line bg-surf px-4 py-1">
            {hourDomains.map((d, i) => (
              <div key={d.id} className={`flex min-h-[60px] items-center gap-3 ${i < hourDomains.length - 1 ? 'border-b border-line' : ''}`}>
                <span aria-hidden="true" className="h-[10px] w-[10px] rounded-[3px]" style={{ background: d.color }} />
                <label htmlFor={`map-${d.id}`} className="flex flex-1 flex-col gap-[1px]"><span className="text-section font-semibold">{d.name}</span><span className="text-caption text-muted">{d.metric}</span></label>
                <span aria-hidden="true" className="h-[14px] w-[14px] rounded-full" style={{ background: GOOGLE_COLOURS[map[d.id as DomainId] ?? ''] }} />
                <select id={`map-${d.id}`} value={map[d.id as DomainId] ?? ''} onChange={(e) => setColour(d.id, e.target.value)} className="h-touch rounded-[10px] border border-field bg-surf px-[10px] text-section text-ink">
                  {Object.keys(GOOGLE_COLOURS).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            ))}
          </div>
          <p className={note}>Body comes from your evening check-ins, Relationships from People, and Money and Home from your weekly review, so they need no colour.</p>
        </section>
        <section className="flex flex-col gap-2 px-4 pt-[18px] desk:px-0">
          <h2 className="px-1 text-section font-semibold desk:px-0">Your data</h2>
          <div className="flex flex-col rounded-card border border-line bg-surf">
            <button type="button" onClick={exportData} className="flex min-h-14 items-center justify-between border-b border-line px-4 text-section font-semibold text-ink">Export everything<span className="text-caption font-normal text-muted">JSON file</span></button>
            <button type="button" onClick={() => setConfirm(true)} className="flex min-h-14 items-center px-4 text-section font-semibold text-ink">Delete my data…</button>
          </div>
          <p className={note}>Stored on this device. Deleting asks you to confirm and can’t be undone.</p>
        </section>
      </div>
      {confirm && (
        <div className="fixed inset-0 z-40" onKeyDown={(e) => e.key === 'Escape' && setConfirm(false)}>
          <div className="absolute inset-0 bg-[rgba(8,10,14,0.45)]" onClick={() => setConfirm(false)} aria-hidden="true" />
          <div role="alertdialog" aria-modal="true" aria-labelledby="del-t" className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[480px] flex-col gap-[10px] rounded-t-feature bg-surf p-4 safe-b shadow-sheet">
            <p id="del-t" className="text-heading font-semibold">Delete all your data?</p>
            <p className="text-small leading-[1.45] text-muted">Everything on this device is removed. This can’t be undone.</p>
            <PrimaryButton onClick={() => { deleteAll(); setConfirm(false) }}>Delete everything</PrimaryButton>
            <button type="button" autoFocus onClick={() => setConfirm(false)} className="flex h-touch w-full items-center justify-center text-body font-semibold text-muted">Cancel</button>
          </div>
        </div>
      )}
    </Screen>
  )
}
