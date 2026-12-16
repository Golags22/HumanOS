import { Link, Navigate, useParams } from 'react-router-dom'
import { Screen } from '../layout/Screen'
import { Caps, Dot, EmptyLine, ScoreBar, TipNote } from '../components/kit'
import { Icon } from '../icons'
import { useStore } from '../../logic/store'
import { useNow } from '../../logic/hooks'
import { useDomains } from '../../logic/useDomains'
import { radarPoint, metricLine } from '../../logic/dashboard'
import { DOMAINS, domainById, type DomainId } from '../../logic/catalog'
import { dayMonth, monthName, weekStart } from '../../logic/calendar'
import { activeCount, byStatus } from '../../logic/projects'
import { LimitDots } from '../components/kit'

const RADAR_TIP = 'Each point is one domain’s monthly score: 1 at the centre, 5 at the edge. The number sits beside each name.'

function Radar({ scores }: { scores: Partial<Record<DomainId, number>> }) {
  const cx = 178, cy = 150, R = 92
  const pt = (k: number, r: number) => radarPoint(k, r, cx, cy)
  const poly = (r: (k: number) => number) => DOMAINS.map((_, k) => pt(k, r(k)).map((n) => n.toFixed(1)).join(',')).join(' ')
  const aria = 'Scores out of 5: ' + DOMAINS.map((d) => `${d.name} ${scores[d.id] ?? 'none'}`).join(', ')
  return (
    <svg viewBox="0 0 356 300" className="h-auto w-full" role="img" aria-label={aria}>
      {[1, 2, 3, 4, 5].map((lv) => <polygon key={lv} points={poly(() => (R * lv) / 5)} fill="none" stroke="var(--line)" />)}
      {DOMAINS.map((_, k) => { const [x, y] = pt(k, R); return <line key={k} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--line)" /> })}
      <polygon points={poly((k) => (R * (scores[DOMAINS[k].id] ?? 0)) / 5)} fill="var(--primary)" fillOpacity="0.18" stroke="var(--primary)" strokeWidth="2" strokeLinejoin="round" />
      {DOMAINS.map((d, k) => { const [x, y] = pt(k, (R * (scores[d.id] ?? 0)) / 5); return <circle key={d.id} cx={x} cy={y} r="3.5" fill="var(--primary)" /> })}
      {DOMAINS.map((d, k) => {
        const [x, y0] = pt(k, R + 18)
        const anchor = Math.abs(x - cx) < 5 ? 'middle' : x > cx ? 'start' : 'end'
        const y = y0 + (Math.abs(y0 - cy) < 5 ? 4 : y0 > cy ? 14 : -2)
        return <text key={d.id} x={x} y={y} textAnchor={anchor} fontSize="12" fontWeight="500" fill="var(--text)">{d.name} {scores[d.id] ?? '–'}</text>
      })}
    </svg>
  )
}

/** Board: “Dashboard” and “Dashboard · desktop”. */
export function Dashboard() {
  const now = useNow()
  const d = useDomains(now)
  const projects = useStore((s) => s.projects)
  const tipSeen = useStore((s) => s.dashTipSeen)
  const dismissTip = useStore((s) => s.dismissDashTip)
  const focus = d.focus ? d.tiles.find((t) => t.id === d.focus)! : null
  const active = byStatus(projects, 'active')
  const hasScores = Object.keys(d.scores).length > 0

  const focusCard = focus && (
    <section aria-label="Focus domain" className="flex flex-col gap-[10px] rounded-feature bg-tint p-18">
      <p className="text-caption font-semibold text-pri-text">Focus this quarter · {focus.name}</p>
      <p className="text-[22px] font-bold">{focus.hasValue ? metricLine(focus.id, focus.value!) : 'Data starts this week'}</p>
      {focus.hasValue && focus.id !== 'home' && (
        <div role="img" aria-label={`${focus.value} of ${focus.target}`} className="h-2 overflow-hidden rounded-[4px] bg-surf"><div className="h-2 rounded-[4px] bg-pri" style={{ width: `${Math.min(100, ((focus.value ?? 0) / domainById(focus.id).target) * 100)}%` }} /></div>
      )}
      <p className="text-small text-muted">{focus.target}{focus.score ? ` · last month scored ${focus.score} of 5` : ''}</p>
    </section>
  )
  const radar = (
    <section aria-labelledby="radarh" className="flex flex-col gap-[6px] rounded-feature border border-line bg-surf p-4">
      <div className="flex items-baseline justify-between"><h2 id="radarh" className="text-section font-semibold">Domain scores · {monthName(d.lastMonth)}</h2><Link to="/reviews/monthly" className="text-small font-medium text-pri-text">Snapshots</Link></div>
      {!tipSeen && <TipNote text={RADAR_TIP} onDismiss={dismissTip} />}
      {hasScores ? <Radar scores={d.scores} /> : <EmptyLine>Scores appear after your first monthly review.</EmptyLine>}
      <p className="text-caption text-muted">Scores 1–5 from your monthly review. Exact numbers sit beside each name.</p>
    </section>
  )
  const tiles = (
    <section aria-labelledby="domains" className="flex flex-col gap-[10px]">
      <h2 id="domains" className="px-1 text-section font-semibold desk:px-0">Life domains</h2>
      <div className="grid grid-cols-2 gap-[10px] desk:grid-cols-4">
        {d.tiles.map((t) => (
          <Link key={t.id} to={`/dashboard/${t.id}`} className="flex flex-col gap-1 rounded-card border border-line bg-surf p-[14px] text-ink">
            <span className="flex items-center gap-2"><Dot color={t.color} /><span className="text-section font-semibold">{t.name}</span></span>
            <span className="mt-1 text-small font-medium">{t.metricText}</span>
            <span className="text-caption text-muted">{t.target}</span>
            <span className="flex items-center gap-[5px] text-caption text-muted">{t.hasValue && <Icon name={t.on ? 'check' : 'dash'} size={14} stroke={2.4} className={t.on ? 'text-ink' : 'text-muted'} />}{t.status}</span>
            <span className="mt-[6px] flex items-center gap-2"><ScoreBar score={t.score} color={t.color} label={t.score ? `Last month: ${t.score} of 5` : 'Not scored yet'} /><span className="text-[12px] font-semibold text-muted">{t.score ?? '–'}/5</span></span>
          </Link>
        ))}
      </div>
    </section>
  )
  const proj = (
    <section aria-labelledby="proj" className="flex flex-col gap-[10px]">
      <div className="flex items-baseline justify-between px-1 desk:px-0"><h2 id="proj" className="text-section font-semibold">Active projects</h2><span className="flex items-center gap-2 text-caption text-muted"><LimitDots used={activeCount(projects)} />{activeCount(projects)} of 3 active</span></div>
      {active.map((p) => (
        <Link key={p.id} to={`/projects/${p.id}`} className="flex flex-col gap-[3px] rounded-card border border-line bg-surf px-4 py-[14px] text-ink"><span className="text-section font-semibold">{p.title}</span><span className="text-caption text-muted">{p.next ? `Next: ${p.next.charAt(0).toLowerCase()}${p.next.slice(1)}` : 'No next action yet'}</span></Link>
      ))}
      <Link to="/projects/new" className="flex h-12 items-center justify-center rounded-card border-[1.5px] border-dashed border-line text-section font-semibold text-pri-text">Add project</Link>
    </section>
  )
  return (
    <Screen title="Dashboard" sub={`Week of ${dayMonth(weekStart(d.today))}`} back={{ to: '/more', label: 'Back to More' }}>
      <div className="flex flex-col gap-4 px-4 pt-4 desk:flex-row desk:flex-wrap desk:items-start desk:gap-6 desk:px-0 desk:pt-0">
        <div className="flex flex-col gap-4 desk:max-w-[440px] desk:flex-[1_1_360px]">{focusCard}{radar}</div>
        <div className="flex flex-col gap-6 desk:flex-[2_1_560px]">{tiles}{proj}</div>
      </div>
    </Screen>
  )
}

/** One domain: this week, last 8 weeks, monthly scores, linked projects. Board: “Domain detail · Work”. */
export function DomainDetail() {
  const { id } = useParams()
  const now = useNow()
  const d = useDomains(now)
  const projects = useStore((s) => s.projects)
  const calendarMap = useStore((s) => s.calendarMap)
  const dom = DOMAINS.find((x) => x.id === id)
  if (!dom) return <Navigate to="/dashboard" replace />
  const tile = d.tiles.find((t) => t.id === dom.id)!
  const hist = d.history(dom.id)
  const max = Math.max(dom.target, ...hist.map((h) => h.value ?? 0), 1) * 1.15
  const months = d.monthsBack(dom.id, 3)
  const linked = projects.filter((p) => p.domain === dom.id && p.status !== 'done')
  const source = dom.source === 'calendar' ? `Counted from Google Calendar events coloured ${calendarMap[dom.id] ?? '—'}, or entered in your weekly review. Change the colour in Settings.`
    : dom.source === 'checkins' ? 'Counted from the sleep you log in your evening check-ins.' : dom.source === 'people' ? 'Counted from People: everyone you marked as contacted this week.' : dom.source === 'money' ? 'Counted from your savings transfers in Money.' : 'Entered in your weekly review.'
  const W = 326, base = 118, bw = 26
  return (
    <Screen title={dom.name} sub={`Life domain${d.focus === dom.id ? ' · focus this quarter' : ''}`} back={{ to: '/dashboard', label: 'Back to Dashboard' }}>
      <div className="flex flex-col gap-3 px-4 pt-4 desk:max-w-[640px] desk:px-0 desk:pt-0">
        <section className="flex flex-col gap-2 rounded-card border border-line bg-surf p-4">
          <Caps>THIS WEEK</Caps>
          <p className="text-title font-bold">{tile.metricText}</p>
          {tile.hasValue && dom.id !== 'home' && <div role="img" aria-label={`${tile.value} of ${dom.target}`} className="h-2 overflow-hidden rounded-[4px] bg-seg"><div className="h-2 rounded-[4px]" style={{ width: `${Math.min(100, ((tile.value ?? 0) / dom.target) * 100)}%`, background: dom.color }} /></div>}
          <p className="text-caption leading-[1.45] text-muted">{source}</p>
        </section>
        <section className="flex flex-col gap-[10px] rounded-card border border-line bg-surf p-4">
          <Caps>LAST 8 WEEKS</Caps>
          {hist.every((h) => h.value === null) ? <EmptyLine>Weeks appear here as you log them.</EmptyLine> : (
            <svg viewBox={`0 0 ${W} 150`} className="h-auto w-full" role="img" aria-label={`${dom.metric}, last 8 weeks: ${hist.map((h) => `week ${h.week} ${h.value ?? 'none'}`).join(', ')}. Target ${dom.target}.`}>
              <line x1="0" x2={W} y1={base - (dom.target / max) * 96} y2={base - (dom.target / max) * 96} stroke="var(--text-muted)" strokeDasharray="4 4" />
              <text x={W} y={base - (dom.target / max) * 96 - 5} textAnchor="end" fontSize="11" fill="var(--text-muted)">target {dom.target}</text>
              {hist.map((h, k) => { const x = 8 + k * 39, v = h.value ?? 0, hh = (v / max) * 96; return (
                <g key={k}>
                  {h.value !== null && <rect x={x} y={base - hh} width={bw} height={hh} rx="4" fill={dom.color} fillOpacity={k < 7 ? 0.55 : 1} />}
                  {h.value !== null && <text x={x + bw / 2} y={base - hh - 5} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text)">{h.value}</text>}
                  <text x={x + bw / 2} y={base + 16} textAnchor="middle" fontSize="11" fill="var(--text-muted)">W{h.week}</text>
                </g>) })}
            </svg>
          )}
        </section>
        <section className="flex flex-col gap-[10px] rounded-card border border-line bg-surf p-4">
          <Caps>MONTHLY SCORE</Caps>
          <div className="flex gap-2">
            {months.map((m) => <div key={m.month} className="flex flex-1 flex-col gap-[2px] rounded-control bg-bg p-3"><span className="text-caption text-muted">{monthName(m.month)}</span><span className="text-[22px] font-bold">{m.score ?? '–'}<span className="text-caption font-medium text-muted"> of 5</span></span></div>)}
          </div>
        </section>
        {linked.map((p) => (
          <Link key={p.id} to={`/projects/${p.id}`} className="flex flex-col gap-[2px] rounded-card border border-line bg-surf px-4 py-[14px] text-ink"><Caps>LINKED PROJECT</Caps><span className="text-body font-semibold">{p.title}</span>{p.next && <span className="text-caption text-muted">Next: {p.next.charAt(0).toLowerCase() + p.next.slice(1)}</span>}</Link>
        ))}
      </div>
    </Screen>
  )
}
