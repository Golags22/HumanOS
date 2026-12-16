import { useStore } from '../../logic/store'
import { Icon } from '../icons'

/** Toast above the capture bar. Stays until the next action, at least 8 s (handled in logic/toast + store). */
export function Toast() {
  const toast = useStore((s) => s.toast)
  const undo = useStore((s) => s.undoCapture)
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[160px] z-30 px-4 desk:bottom-6 desk:left-[232px]">
      {toast && (
        <div className="pointer-events-auto mx-auto flex max-w-[480px] items-center justify-between gap-2 rounded-button bg-toast py-[6px] pl-4 pr-[6px] text-toast-ink">
          <span className="flex items-center gap-[10px] text-section font-medium">
            <Icon name="check" size={18} stroke={2.4} />
            {toast.text}
          </span>
          {toast.action ? (
            <button type="button" onClick={() => undo(toast.action!.itemId)} className="h-touch px-[14px] text-section font-semibold text-toast-link">
              {toast.action.label}
            </button>
          ) : (
            <span className="h-touch" />
          )}
        </div>
      )}
    </div>
  )
}
