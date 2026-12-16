/** Toast timing from the build requirements: stays until the next action, never less than 8 seconds. Pure. */
export const TOAST_MIN_MS = 8000

export interface ToastState {
  id: number
  text: string
  action?: { label: string; kind: 'undo-capture'; itemId: string }
  shownAt: number
}

/** May a user action dismiss the toast now? Only once it has been visible for 8 s. */
export function canDismissOnAction(t: ToastState | null, now: number): boolean {
  return !!t && now - t.shownAt >= TOAST_MIN_MS
}
