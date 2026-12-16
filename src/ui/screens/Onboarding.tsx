import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FlowScreen } from '../layout/Screen'
import { Chips, DoneMark, Field, INPUT, Intro, PrimaryButton, StepProgress, Switch, TextButton } from '../components/kit'
import { useStore } from '../../logic/store'
import { askToNotify, connectCalendar } from '../../logic/background'
import { calendarAvailable } from '../../logic/google'
import { REMINDERS } from '../../logic/catalog'
import type { ThemePref } from '../../logic/types'

const WAKES = ['06:00', '06:30', '07:00', '07:30', '08:00']
const THEMES: { id: ThemePref; label: string; desc: string }[] = [
  { id: 'light', label: 'Light', desc: 'Calm and bright, for daytime' },
  { id: 'dark', label: 'Dark', desc: 'Easy on the eyes at night' },
  { id: 'system', label: 'System', desc: 'Follows your phone' },
]

/** First run: welcome, wake time, calendar, reminders, theme, done. Board: “Onboarding”. */
export function Onboarding() {
  const finish = useStore((s) => s.finishOnboarding)
  const setThemePref = useStore((s) => s.setThemePref)
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [wake, setWake] = useState('07:00')
  const [off, setOff] = useState<Record<string, boolean>>({})
  const [theme, setTheme] = useState<ThemePref>('system')
  const [cal, setCal] = useState<'idle' | 'busy' | 'on' | 'failed'>('idle')
  const done = (to: string) => { finish({ wake, connected: cal === 'on', remindersOff: off, theme }); navigate(to) }
  const connect = () => { setCal('busy'); connectCalendar().then(() => setCal('on'), () => setCal('failed')) }
  /** Leaving the reminders step asks the browser once, from this click, if any reminder is on. */
  const next = () => { if (step === 3 && REMINDERS.slice(0, 3).some((r) => !off[r.id])) void askToNotify(); setStep(step + 1) }

  const bottom =
    step === 0 ? <PrimaryButton onClick={() => setStep(1)}>Start</PrimaryButton>
    : step <= 4 ? <div className="flex gap-[10px]"><TextButton className="flex-1" onClick={() => setStep(step - 1)}>Back</TextButton><PrimaryButton className="flex-[2]" onClick={next}>{step === 2 && cal !== 'on' ? 'Skip for now' : 'Next'}</PrimaryButton></div>
    : <div className="flex flex-col gap-1"><PrimaryButton onClick={() => done('/')}>Go to Today</PrimaryButton><button type="button" onClick={() => done('/plan')} className="flex h-[52px] items-center justify-center text-body font-semibold text-pri-text">See your 30-day plan</button></div>

  return (
    <FlowScreen barTitle="Welcome" close={() => done('/')} bottom={bottom}>
      {step >= 1 && step <= 4 && <StepProgress label={`Step ${step} of 4`} steps={4} at={step} />}
      {step === 0 && (
        <section className="flex flex-col gap-[18px] px-6 pt-[72px]">
          <img src="./app-icon.svg" width={72} height={72} alt="Human OS" />
          <h2 className="text-[30px] font-bold leading-[1.2] tracking-[-0.015em]">One system.<br />Two minutes a day.</h2>
          <p className="text-section leading-[1.5] text-muted">Human OS runs your habits, rules and reviews, so good decisions happen without willpower. Setup takes about two minutes.</p>
        </section>
      )}
      {step === 1 && (
        <>
          <Intro title="When do you want to wake up?" text="Your fixed wake time is the first item of the Floor and your first rule." />
          <div className="flex flex-col gap-[18px] px-5 pt-6">
            <Chips label="Wake time" options={WAKES.map((w) => ({ id: w, label: w }))} value={WAKES.includes(wake) ? wake : null} onChange={setWake} />
            <Field id="waketime" label="Another time"><input id="waketime" type="time" value={wake} onChange={(e) => setWake(e.target.value)} className={`${INPUT} !w-40`} /></Field>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <Intro title="Connect Google Calendar?" text="Read-only. Today shows your next events, and calendar hours count toward your life domains." />
          <div className="flex flex-col gap-3 px-5 pt-6">
            <button type="button" disabled={!calendarAvailable() || cal === 'busy' || cal === 'on'} onClick={connect}
              className={`flex h-[52px] w-full items-center justify-center rounded-button border border-line text-section font-semibold text-ink ${!calendarAvailable() || cal === 'busy' ? 'opacity-45' : ''}`}>
              {cal === 'on' ? 'Connected, read-only' : cal === 'busy' ? 'Connecting…' : 'Connect Google Calendar'}
            </button>
            <p role="status" className="text-caption leading-[1.45] text-muted">
              {cal === 'failed' ? 'Couldn’t connect. You can try again later in Settings.' : !calendarAvailable() ? 'Calendar connection isn’t set up for this copy of the app yet. You can connect later in Settings.' : 'You can connect or disconnect later in Settings.'}
            </p>
          </div>
        </>
      )}
      {step === 3 && (
        <>
          <Intro title="When should we remind you?" text="Three gentle reminders at most. None of them count days." />
          <ul className="mx-4 mt-6 rounded-card border border-line bg-surf">
            {REMINDERS.slice(0, 3).map((r, i) => (
              <li key={r.id} className={`flex min-h-16 items-center gap-3 py-2 pl-4 pr-2 ${i < 2 ? 'border-b border-line' : ''}`}>
                <span className="flex flex-1 flex-col gap-[1px]"><span className="text-body font-semibold">{r.name}</span><span className="text-caption text-muted">{r.what}</span></span>
                <span className="tabular text-section font-semibold">{r.time}</span>
                <Switch on={!off[r.id]} label={`${r.name} reminder at ${r.time}`} onToggle={() => setOff({ ...off, [r.id]: !off[r.id] })} />
              </li>
            ))}
          </ul>
        </>
      )}
      {step === 4 && (
        <>
          <Intro title="Light or dark?" text="You can switch anytime with the sun and moon button on every screen." />
          <div role="radiogroup" aria-label="Theme" className="flex flex-col gap-2 px-4 pt-6">
            {THEMES.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={theme === t.id} onClick={() => { setTheme(t.id); setThemePref(t.id) }}
                className={`flex min-h-16 flex-col justify-center gap-[2px] rounded-button border-[1.5px] px-4 py-[10px] text-left ${theme === t.id ? 'border-pri bg-tint' : 'border-line bg-surf'}`}>
                <span className="text-body font-semibold">{t.label}</span><span className="text-caption text-muted">{t.desc}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {step === 5 && <DoneMark title="You’re set." text="This week you install the daily loop: a morning and an evening check-in. Each week of your 30-day plan adds one layer." />}
    </FlowScreen>
  )
}
