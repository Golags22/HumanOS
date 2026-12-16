import { useEffect, useRef } from 'react'
import { useStore } from '../../logic/store'
import { canSave } from '../../logic/inbox'
import { Icon } from '../icons'

/** Phone capture bar, fixed above the tab bar on every screen. */
export function CaptureBar({ onOpen }: { onOpen: () => void }) {
  const draft = useStore((s) => s.captureDraft)
  return (
    <div className="bg-bg px-4 pb-2 pt-3">
      <button type="button" onClick={onOpen} className="flex h-[52px] w-full items-center gap-[10px] rounded-button border border-line bg-surf pl-4 pr-2 text-left text-body text-muted">
        <span className="flex-1 truncate">{draft || 'Capture a thought…'}</span>
        <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-pri text-on-pri">
          <Icon name="plus" size={18} stroke={2.2} />
        </span>
      </button>
    </div>
  )
}

/** Desktop capture field, top right of every screen; N opens it. */
export function CaptureField({ onOpen }: { onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="flex h-touch min-w-[260px] items-center justify-between gap-4 rounded-[10px] border border-line bg-surf px-3 text-small text-muted">
      <span>Capture a thought…</span>
      <span className="rounded-[6px] border border-line px-[6px] py-[2px] text-[12px]">N</span>
    </button>
  )
}

/**
 * Capture sheet. Focus goes to the field on open, stays inside the sheet (Tab wraps),
 * Escape or Cancel closes, and focus returns to what opened it.
 */
export function CaptureSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const draft = useStore((s) => s.captureDraft)
  const setDraft = useStore((s) => s.setCaptureDraft)
  const save = useStore((s) => s.captureItem)
  const sheet = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    opener.current = document.activeElement as HTMLElement | null
    field.current?.focus()
    return () => opener.current?.focus?.()
  }, [open])

  if (!open) return null
  const ok = canSave(draft)
  const submit = () => {
    if (!ok) return
    save(draft)
    onClose()
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose()
    if (e.key === 'Tab') {
      const f = sheet.current?.querySelectorAll<HTMLElement>('button:not([disabled]), textarea')
      if (!f || f.length === 0) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
  }
  return (
    <div className="fixed inset-0 z-40" onKeyDown={onKeyDown}>
      <div className="absolute inset-0 bg-[rgba(8,10,14,0.45)]" onClick={onClose} aria-hidden="true" />
      <div ref={sheet} role="dialog" aria-modal="true" aria-labelledby="cap-label" className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[480px] flex-col gap-3 rounded-t-feature bg-surf px-4 safe-b pt-[10px] shadow-sheet">
        <span aria-hidden="true" className="h-1 w-9 self-center rounded-[2px] bg-line" />
        <div className="flex items-center justify-between">
          <label htmlFor="cap" id="cap-label" className="text-body font-semibold">Capture to inbox</label>
          <button type="button" onClick={onClose} className="h-touch px-2 text-section text-muted">Cancel</button>
        </div>
        <textarea
          ref={field}
          id="cap"
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() } }}
          placeholder="Anything on your mind…"
          className="w-full resize-none rounded-control border-2 border-pri bg-bg px-[14px] py-3 text-body leading-[1.45] text-ink outline-none"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-caption text-muted">Sort it tonight, not now.</span>
          <button type="button" onClick={submit} disabled={!ok} className={`h-12 rounded-control bg-pri px-6 text-body font-semibold text-on-pri ${ok ? '' : 'opacity-45'}`}>Save</button>
        </div>
      </div>
    </div>
  )
}
