/** Shared controls from the Components board. Presentation only. */
import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { nextIndex } from '../../logic/roving'
import { Icon } from '../icons'

const PRI = 'flex h-[52px] w-full items-center justify-center rounded-button bg-pri text-body font-semibold text-on-pri'
const SEC = 'flex h-12 w-full items-center justify-center gap-2 rounded-button border border-line bg-transparent text-section font-semibold text-ink'
const TXT = 'flex h-[52px] w-full items-center justify-center rounded-button text-body font-semibold text-muted'

export function PrimaryButton({ children, onClick, disabled, className = '' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; className?: string }) {
  return <button type="button" onClick={onClick} disabled={disabled} className={`${PRI} ${disabled ? 'opacity-45' : ''} ${className}`}>{children}</button>
}
export function PrimaryLink({ to, children, className = '' }: { to: string; children: ReactNode; className?: string }) {
  return <Link to={to} className={`${PRI} ${className}`}>{children}</Link>
}
export function SecondaryButton({ children, onClick, className = '' }: { children: ReactNode; onClick?: () => void; className?: string }) {
  return <button type="button" onClick={onClick} className={`${SEC} ${className}`}>{children}</button>
}
export function SecondaryLink({ to, children, className = '' }: { to: string; children: ReactNode; className?: string }) {
  return <Link to={to} className={`${SEC} ${className}`}>{children}</Link>
}
export function TextButton({ children, onClick, disabled, className = '' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; className?: string }) {
  return <button type="button" onClick={onClick} disabled={disabled} className={`${TXT} ${disabled ? 'opacity-40' : ''} ${className}`}>{children}</button>
}
export function TextLink({ to, children, className = '' }: { to: string; children: ReactNode; className?: string }) {
  return <Link to={to} className={`${TXT} ${className}`}>{children}</Link>
}

export function SectionHead({ title, id, link }: { title: string; id?: string; link?: { to: string; label: string } }) {
  return (
    <div className="flex items-baseline justify-between px-1 desk:px-0">
      <h2 id={id} className="text-section font-semibold">{title}</h2>
      {link && <Link to={link.to} className="text-small font-medium text-pri-text">{link.label}</Link>}
    </div>
  )
}

export function Section({ children, className = '', label }: { children: ReactNode; className?: string; label?: string }) {
  return <section aria-label={label} className={`flex flex-col gap-2 px-4 pt-5 desk:px-0 ${className}`}>{children}</section>
}

export function EmptyLine({ children }: { children: ReactNode }) {
  return <p className="rounded-card border-[1.5px] border-dashed border-line p-4 text-center text-small leading-[1.45] text-muted">{children}</p>
}

export function FeatureCard({ eyebrow, title, text, children, className = '' }: { eyebrow: string; title?: string; text?: string; children?: ReactNode; className?: string }) {
  return (
    <section className={`flex flex-col gap-[6px] rounded-feature bg-tint p-18 ${className}`}>
      <p className="text-caption font-semibold text-pri-text">{eyebrow}</p>
      {title && <p className="text-title font-bold">{title}</p>}
      {text && <p className="mb-2 text-small leading-[1.45] text-muted">{text}</p>}
      {children}
    </section>
  )
}

export function Caps({ children, tone = 'muted' }: { children: ReactNode; tone?: 'muted' | 'pri' }) {
  return <p className={`text-[12px] font-semibold tracking-[0.02em] ${tone === 'pri' ? 'text-pri-text' : 'text-muted'}`}>{children}</p>
}

export function Field({ id, label, optional, hint, children }: { id?: string; label: string; optional?: boolean; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-[6px]">
      {id ? (
        <label htmlFor={id} className="text-small font-semibold">{label}{optional && <span className="font-normal text-muted"> (optional)</span>}</label>
      ) : (
        <p className="text-small font-semibold">{label}</p>
      )}
      {children}
      {hint && <p className="text-caption leading-[1.45] text-muted">{hint}</p>}
    </div>
  )
}
export const INPUT = 'h-12 w-full rounded-control border border-field bg-surf px-[14px] text-body text-ink'
export const AREA = 'w-full resize-y rounded-control border border-field bg-surf px-[14px] py-3 text-body leading-[1.45] text-ink'

/** Radio chips with roving focus (arrow keys move, one tab stop). */
export function Chips<T extends string>({ label, options, value, onChange, wrap = true }: { label: string; options: { id: T; label: string }[]; value: T | null; onChange: (v: T) => void; wrap?: boolean }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const cur = Math.max(0, options.findIndex((o) => o.id === value))
  return (
    <div role="radiogroup" aria-label={label} className={`flex gap-2 ${wrap ? 'flex-wrap' : ''}`}
      onKeyDown={(e) => { const n = nextIndex(cur, options.length, e.key); if (n === null) return; e.preventDefault(); onChange(options[n].id); refs.current[n]?.focus() }}>
      {options.map((o, i) => {
        const on = o.id === value
        return (
          <button key={o.id} ref={(el) => { refs.current[i] = el }} type="button" role="radio" aria-checked={on} tabIndex={i === cur ? 0 : -1} onClick={() => onChange(o.id)}
            className={`min-h-touch rounded-full border-[1.5px] px-4 text-section font-semibold ${on ? 'border-pri bg-tint text-pri-text' : 'border-line bg-surf text-ink'}`}>
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** Switch: 46 × 28 track in a 60 × 44 target. */
export function Switch({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={`${label}, ${on ? 'on' : 'off'}`} onClick={onToggle} className="flex h-touch w-[60px] flex-none items-center justify-center">
      <span className={`flex h-7 w-[46px] items-center rounded-full p-[3px] transition-colors duration-fast ${on ? 'justify-end bg-pri' : 'justify-start bg-field'}`}>
        <span className={`h-[22px] w-[22px] rounded-full ${on ? 'bg-on-pri' : 'bg-surf'}`} />
      </span>
    </button>
  )
}

export function StepProgress({ label, steps, at }: { label: string; steps: number; at: number }) {
  return (
    <div className="flex flex-col gap-2 px-5 pt-4">
      <p className="text-caption text-muted">{label}</p>
      <div role="img" aria-label={label} className="grid gap-[6px]" style={{ gridTemplateColumns: `repeat(${steps}, minmax(0, 1fr))` }}>
        {Array.from({ length: steps }, (_, k) => <span key={k} className={`h-1 rounded-[2px] ${k < at ? 'bg-pri' : 'bg-line'}`} />)}
      </div>
    </div>
  )
}

export function Intro({ title, text, top = 'pt-8' }: { title: string; text: string; top?: string }) {
  return (
    <section className={`flex flex-col gap-[10px] px-5 ${top}`}>
      <h2 className="text-question font-bold">{title}</h2>
      <p className="text-section leading-[1.5] text-muted">{text}</p>
    </section>
  )
}

export function DoneMark({ title, text }: { title: string; text: string }) {
  return (
    <section role="status" className="flex flex-col items-center gap-[14px] px-7 pt-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-tint text-pri-text"><Icon name="check" size={30} stroke={2.4} /></span>
      <h2 className="text-question font-bold">{title}</h2>
      <p className="text-section leading-[1.5] text-muted">{text}</p>
    </section>
  )
}

export function ListCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <ul className={`rounded-card border border-line bg-surf [&>li:not(:last-child)]:border-b [&>li]:border-line ${className}`}>{children}</ul>
}

export function ChevronRow({ to, title, meta, icon }: { to: string; title: string; meta?: string; icon?: ReactNode }) {
  return (
    <li>
      <Link to={to} className="flex min-h-[60px] items-center gap-[14px] py-[10px] pl-[14px] pr-3 text-ink">
        {icon}
        <span className="flex flex-1 flex-col gap-[1px]">
          <span className="text-body font-semibold">{title}</span>
          {meta && <span className="text-caption text-muted">{meta}</span>}
        </span>
        <Icon name="chevron" size={18} className="text-muted" />
      </Link>
    </li>
  )
}

export function Dot({ color, size = 10 }: { color: string; size?: number }) {
  return <span aria-hidden="true" className="flex-none rounded-[3px]" style={{ width: size, height: size, background: color }} />
}

export function ScoreBar({ score, color, label }: { score: number | null; color: string; label: string }) {
  return (
    <span role="img" aria-label={label} className="grid flex-1 grid-cols-5 gap-[3px]">
      {[1, 2, 3, 4, 5].map((n) => <span key={n} className="h-[6px] rounded-[3px]" style={{ background: score && n <= score ? color : 'var(--line)' }} />)}
    </span>
  )
}

export function LimitDots({ used }: { used: number }) {
  return (
    <span role="img" aria-label={`${used} of 3 active slots used`} className="flex gap-1">
      {[0, 1, 2].map((k) => <span key={k} className={`h-[10px] w-[10px] rounded-full ${k < used ? 'bg-pri' : 'box-border border-[1.5px] border-muted'}`} />)}
    </span>
  )
}

export function TipNote({ text, onDismiss }: { text: string; onDismiss: () => void }) {
  return (
    <div role="note" className="flex items-start gap-[10px] rounded-control bg-tint py-3 pl-[14px] pr-2">
      <p className="flex-1 text-small leading-[1.45]">{text}</p>
      <button type="button" onClick={onDismiss} className="-my-[10px] h-touch rounded-[10px] px-3 text-small font-semibold text-pri-text">Got it</button>
    </div>
  )
}
