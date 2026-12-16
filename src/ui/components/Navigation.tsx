import { NavLink } from 'react-router-dom'
import { Icon, type IconName } from '../icons'
import { ThemeToggleWide } from './ThemeToggle'

const TABS: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Today', icon: 'today' },
  { to: '/inbox', label: 'Inbox', icon: 'inbox' },
  { to: '/projects', label: 'Projects', icon: 'projects' },
  { to: '/people', label: 'People', icon: 'people' },
  { to: '/more', label: 'More', icon: 'more' },
]

/** Phone tab bar: five items, 50 px tall, labels always visible. */
export function TabBar() {
  return (
    <nav aria-label="Main" className="flex border-t border-line bg-surf px-1 pt-1" style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}>
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.to === '/'}
          className={({ isActive }) => `flex min-h-[50px] flex-1 flex-col items-center justify-center gap-[3px] text-micro ${isActive ? 'font-semibold text-pri-text' : 'font-medium text-muted'}`}
        >
          <Icon name={t.icon} />
          {t.label}
        </NavLink>
      ))}
    </nav>
  )
}

const GROUPS: { title?: string; items: { to: string; label: string; icon: IconName }[] }[] = [
  { items: TABS.slice(0, 4) },
  { title: 'Money and food', items: [{ to: '/money', label: 'Money', icon: 'money' }, { to: '/food', label: 'Food planner', icon: 'food' }] },
  { title: 'Tracking and rules', items: [{ to: '/dashboard', label: 'Dashboard', icon: 'dashboard' }, { to: '/rules', label: 'Rules', icon: 'rules' }, { to: '/reviews', label: 'Reviews', icon: 'reviews' }] },
  { title: 'Foundation', items: [{ to: '/charter', label: 'Charter', icon: 'charter' }, { to: '/plan', label: '30-day plan', icon: 'plan' }] },
]

const sideLink = ({ isActive }: { isActive: boolean }) =>
  `flex h-10 items-center gap-3 rounded-[10px] px-3 text-section ${isActive ? 'bg-tint font-semibold text-pri-text' : 'font-medium text-muted'}`

/** Desktop sidebar: the 11 screens under their four groups, Settings, theme. */
export function Sidebar() {
  return (
    <aside className="sticky top-0 flex h-dvh w-[232px] flex-none flex-col gap-5 overflow-y-auto border-r border-line bg-surf px-4 py-7">
      <p className="px-3 text-[18px] font-bold">Human OS</p>
      <nav aria-label="Main" className="flex flex-col gap-[2px]">
        {GROUPS.map((g, i) => (
          <div key={i} className="flex flex-col gap-[2px]">
            {g.title && <p className="mx-3 mb-1 mt-[14px] text-[12px] font-semibold text-muted">{g.title}</p>}
            {g.items.map((it) => (
              <NavLink key={it.to} to={it.to} end={it.to === '/'} className={sideLink}>
                <Icon name={it.icon} size={20} />
                {it.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="flex-1" />
      <NavLink to="/settings" className={sideLink}>
        <Icon name="settings" size={20} />
        Settings
      </NavLink>
      <ThemeToggleWide />
    </aside>
  )
}
