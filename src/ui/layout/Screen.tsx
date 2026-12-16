import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../icons'
import { ThemeToggle } from '../components/ThemeToggle'
import { CaptureField } from '../components/Capture'
import { useCapture } from './captureContext'

/**
 * A tab screen. Phone: header with theme toggle, content, then the `bottom` slot just above the
 * fixed capture bar (150 px bottom padding keeps focus clear of the bars). Desktop: header with
 * the capture field, content in the main column.
 */
export function Screen({ title, sub, back, bottom, children, accentSub = false, question = false }: { title: string; sub: string; back?: { to: string; label: string }; bottom?: ReactNode; children: ReactNode; accentSub?: boolean; question?: boolean }) {
  const { open } = useCapture()
  return (
    <div className="mx-auto flex min-h-dvh max-w-[640px] flex-col pb-[150px] desk:max-w-none desk:px-12 desk:pb-14 desk:pt-8">
      {/* Phone header */}
      <header className="flex items-start justify-between gap-3 px-5 pt-5 desk:hidden">
        <div className="flex items-start gap-[2px]">
          {back && (
            <Link to={back.to} aria-label={back.label} className="-ml-[14px] flex h-touch w-touch items-center justify-center text-ink">
              <Icon name="back" />
            </Link>
          )}
          <div className="flex flex-col gap-[2px]">
            <p className={`text-caption ${accentSub ? 'font-semibold text-pri-text' : 'text-muted'}`}>{sub}</p>
            <h1 className={question ? 'mt-1 text-question font-bold' : 'text-display font-bold'}>{title}</h1>
          </div>
        </div>
        <ThemeToggle />
      </header>
      {/* Desktop header */}
      <header className="hidden flex-wrap items-end justify-between gap-4 pb-6 desk:flex">
        <div className="flex flex-col gap-1">
          {back && <Link to={back.to} className="text-small font-medium text-pri-text">‹ {back.label.replace(/^Back to /, '')}</Link>}
          <p className="text-small text-muted">{sub}</p>
          <h1 className="text-desk font-bold">{title}</h1>
        </div>
        <CaptureField onOpen={open} />
      </header>
      {children}
      <div className="flex-1 desk:hidden" />
      {bottom && <div className="pt-3 desk:pt-6">{bottom}</div>}
    </div>
  )
}

/** Full-screen task (outcome picker, check-ins): close, title, theme; no tab bar. Centred 480 wide on desktop. */
export function FlowScreen({ barTitle, close, children, bottom }: { barTitle: string; close: () => void; children: ReactNode; bottom: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col">
      <header className="flex items-center justify-between px-3 pt-3">
        <button type="button" onClick={close} aria-label="Close. Your progress is saved." className="flex h-touch w-touch items-center justify-center rounded-control text-ink">
          <Icon name="close" />
        </button>
        <h1 className="text-body font-semibold">{barTitle}</h1>
        <ThemeToggle />
      </header>
      <main className="flex flex-1 flex-col">
        {children}
        <div className="flex-1" />
        <div className="sticky bottom-0 bg-bg px-4 safe-b-flow pt-3">{bottom}</div>
      </main>
    </div>
  )
}
