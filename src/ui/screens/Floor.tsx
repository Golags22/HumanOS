import { Link, useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import { Screen } from '../layout/Screen'
import { EmptyLine, FeatureCard, SecondaryButton } from '../components/kit'
import { useStore } from '../../logic/store'
import { floorItems } from '../../logic/floor'
import { RECOVERY_PLANS, RECOVERY_STEPS, RECOVERY_STEP_UP } from '../../logic/catalog'

const CHIP = 'inline-flex h-touch items-center rounded-full border border-line bg-surf px-[14px] text-small font-medium text-ink'

/** The full Floor with recovery plans. Board: “Floor mode”. */
export function Floor() {
  const floor = useStore((s) => s.day.floor)
  const toggle = useStore((s) => s.toggleFloorItem)
  const wake = useStore((s) => s.wake)
  const dismissMissed = useStore((s) => s.dismissMissed)
  const navigate = useNavigate()
  const items = floorItems(wake)
  return (
    <Screen title="Rough day? Start with the Floor." sub="Floor mode" accentSub question back={{ to: '/', label: 'Back to Today' }}
      bottom={<div className="px-4 desk:px-0 desk:max-w-[480px]"><SecondaryButton onClick={() => { dismissMissed(); navigate('/') }}>Back to a normal day</SecondaryButton></div>}>
      <div className="desk:max-w-[640px]">
        <p className="px-5 pt-2 text-section leading-[1.45] text-muted desk:px-0">Just these four. Nothing else is asked of you today.</p>
        <ul className="mx-4 mt-4 rounded-card border border-line bg-surf desk:mx-0">
          {items.map((f, i) => (
            <li key={f.key} className={i < items.length - 1 ? 'border-b border-line' : ''}>
              <label className="flex min-h-14 cursor-pointer items-center gap-[14px] px-4 py-2">
                <input type="checkbox" checked={floor[f.key]} onChange={() => toggle(f.key)} className="h-[22px] w-[22px] accent-[var(--primary)]" />
                <span className="flex flex-col gap-[1px]"><span className="text-body font-medium">{f.label}</span><span className="text-caption text-muted">{f.sub}</span></span>
              </label>
            </li>
          ))}
        </ul>
        <section aria-labelledby="plans" className="flex flex-col gap-[10px] px-4 pt-5 desk:px-0">
          <h2 id="plans" className="px-1 text-section font-semibold desk:px-0">Need more? Recovery plans</h2>
          <div className="flex flex-wrap gap-2">
            {RECOVERY_PLANS.map((p) => <Link key={p} to={`/recovery/${encodeURIComponent(p)}`} className={CHIP}>{p}</Link>)}
          </div>
        </section>
      </div>
    </Screen>
  )
}

/** One recovery plan. Board: “Recovery plan · bad week”. Steps are the canvas draft (Bad week only); others await content. */
export function RecoveryPlan() {
  const name = decodeURIComponent(useParams().name ?? 'Bad week')
  const [done, setDone] = useState<Record<number, boolean>>({})
  const hasSteps = name === 'Bad week'
  return (
    <Screen title={name} sub="Recovery plan" back={{ to: '/floor', label: 'Back to the Floor' }}>
      <div className="desk:max-w-[640px]">
        {hasSteps ? (
          <>
            <p className="px-5 pt-2 text-section leading-[1.5] text-muted desk:px-0">For a week where everything slips. Five steps, about 15 minutes in total.</p>
            <ul className="mx-4 mt-4 rounded-card border border-line bg-surf desk:mx-0">
              {RECOVERY_STEPS.map((s, i) => (
                <li key={i} className={i < RECOVERY_STEPS.length - 1 ? 'border-b border-line' : ''}>
                  <label className="flex min-h-16 cursor-pointer items-start gap-[14px] px-4 py-[10px]">
                    <input type="checkbox" checked={!!done[i]} onChange={() => setDone({ ...done, [i]: !done[i] })} className="mt-[2px] h-[22px] w-[22px] flex-none accent-[var(--primary)]" />
                    <span className="flex flex-col gap-[2px]"><span className="text-body font-medium">{s.title}</span><span className="text-caption leading-[1.4] text-muted">{s.text}</span></span>
                  </label>
                </li>
              ))}
            </ul>
            <FeatureCard eyebrow="WHEN TO STEP BACK UP" className="mx-4 mt-3 !gap-1 rounded-card !p-4 desk:mx-0">
              <p className="text-section leading-[1.45]">{RECOVERY_STEP_UP}</p>
            </FeatureCard>
          </>
        ) : (
          <div className="px-4 pt-4 desk:px-0"><EmptyLine>The steps for this plan have not been written yet.</EmptyLine></div>
        )}
        <section className="flex flex-col gap-2 px-4 pt-[18px] desk:px-0">
          <h2 className="px-1 text-section font-semibold desk:px-0">Other plans</h2>
          <div className="flex flex-wrap gap-2">
            {RECOVERY_PLANS.filter((p) => p !== name).map((p) => <Link key={p} to={`/recovery/${encodeURIComponent(p)}`} className={CHIP}>{p}</Link>)}
          </div>
        </section>
      </div>
    </Screen>
  )
}
