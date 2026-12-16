/** Theme rules. The sun/moon button switches to the opposite of what is showing. Pure. */
import type { ResolvedTheme, ThemePref } from './types'

export function resolveTheme(pref: ThemePref, systemDark: boolean): ResolvedTheme {
  if (pref === 'system') return systemDark ? 'dark' : 'light'
  return pref
}

export function toggledPref(pref: ThemePref, systemDark: boolean): ThemePref {
  return resolveTheme(pref, systemDark) === 'dark' ? 'light' : 'dark'
}

/** The toggle’s label says what it will switch to. */
export function toggleLabel(resolved: ResolvedTheme): string {
  return resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
}
