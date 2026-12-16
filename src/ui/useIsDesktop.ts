import { useSyncExternalStore } from 'react'

/** True at the desktop breakpoint (1024 px and up), where the sidebar replaces the tab bar. */
const q = () => window.matchMedia('(min-width: 1024px)')
export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = q()
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => q().matches,
  )
}
