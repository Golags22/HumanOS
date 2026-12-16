import { useRef } from 'react'
import { nextIndex } from '../../logic/roving'

/** Segmented tabs: one tab stop, arrow keys move between segments (roving tab index). */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: { id: T; label: string }[]; value: T; onChange: (id: T) => void; label: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const current = options.findIndex((o) => o.id === value)
  const onKeyDown = (e: React.KeyboardEvent) => {
    const n = nextIndex(current, options.length, e.key)
    if (n === null) return
    e.preventDefault()
    onChange(options[n].id)
    refs.current[n]?.focus()
  }
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="grid grid-cols-3 gap-1 rounded-control bg-seg p-1">
      {options.map((o, i) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            ref={(el) => { refs.current[i] = el }}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.id)}
            className={`h-10 rounded-seg text-section ${on ? 'bg-surf font-semibold text-ink shadow-raised' : 'font-medium text-muted'}`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
