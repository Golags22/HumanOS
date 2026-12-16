import { Screen } from '../layout/Screen'
import { ChevronRow } from '../components/kit'
import { Icon, type IconName } from '../icons'

const GROUPS: { title: string; rows: { to: string; icon: IconName; label: string; desc: string }[] }[] = [
  { title: 'Money and food', rows: [{ to: '/money', icon: 'money', label: 'Money', desc: '50/30/20, budget, transactions' }, { to: '/food', icon: 'food', label: 'Food planner', desc: 'Meals for the month, ideas pool' }] },
  { title: 'Tracking and rules', rows: [{ to: '/dashboard', icon: 'dashboard', label: 'Dashboard', desc: '8 domains at a glance' }, { to: '/rules', icon: 'rules', label: 'Rules', desc: 'Decisions made once' }, { to: '/reviews', icon: 'reviews', label: 'Reviews', desc: 'Weekly, monthly, quarterly, yearly' }] },
  { title: 'Foundation', rows: [{ to: '/charter', icon: 'charter', label: 'Charter', desc: 'Values, no-list, yearly theme' }, { to: '/plan', icon: 'plan', label: '30-day plan', desc: 'Your install, week by week' }] },
  { title: 'App', rows: [{ to: '/settings', icon: 'settings', label: 'Settings', desc: 'Theme, notifications, Google Calendar' }] },
]

/** Everything beyond the daily four. Board: “More”. On desktop the sidebar lists the same screens. */
export function More() {
  return (
    <Screen title="More" sub="Everything beyond the daily four">
      <div className="desk:max-w-[640px]">
        {GROUPS.map((g) => (
          <section key={g.title} className="flex flex-col gap-2 px-4 pt-[18px] desk:px-0">
            <h2 className="px-1 text-section font-semibold desk:px-0">{g.title}</h2>
            <ul className="rounded-card border border-line bg-surf [&>li:not(:last-child)]:border-b [&>li]:border-line">
              {g.rows.map((r) => <ChevronRow key={r.to} to={r.to} title={r.label} meta={r.desc} icon={<span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-tint text-pri-text"><Icon name={r.icon} size={20} /></span>} />)}
            </ul>
          </section>
        ))}
      </div>
    </Screen>
  )
}
