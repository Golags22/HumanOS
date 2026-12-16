import { useTheme } from '../../logic/hooks'
import { Icon } from '../icons'

/** Sun/moon button, 44 × 44. Its label says what it will switch to. */
export function ThemeToggle() {
  const { resolved, label, toggle } = useTheme()
  return (
    <button type="button" aria-label={label} onClick={toggle} className="flex h-touch w-touch flex-none items-center justify-center rounded-control border border-line bg-surf text-ink">
      <Icon name={resolved === 'dark' ? 'sun' : 'moon'} size={20} />
    </button>
  )
}

/** Desktop sidebar version: icon plus the word for the mode it switches to. */
export function ThemeToggleWide() {
  const { resolved, word, toggle } = useTheme()
  return (
    <button type="button" onClick={toggle} className="flex h-touch items-center gap-[10px] rounded-[10px] border border-line bg-surf px-3 text-small font-medium text-ink">
      <Icon name={resolved === 'dark' ? 'sun' : 'moon'} size={18} />
      {word}
    </button>
  )
}
