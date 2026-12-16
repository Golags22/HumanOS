/** Each domain’s value this week and its scores, from their sources. Glue between store and rules; no UI. */
import { useMemo } from 'react'
import { useStore } from './store'
import { dayKey } from './time'
import { addDays, monthKey, prevMonth, weekStart, isoWeek } from './calendar'
import { contactedSince } from './people'
import { savedPct, spentByPart } from './money'
import { weekValues, metricLine, targetLine, onTarget } from './dashboard'
import { DOMAINS, type DomainId } from './catalog'

export function useDomains(now: Date) {
  const s = useStore()
  return useMemo(() => {
    const today = dayKey(now)
    const wk = weekStart(today)
    const month = monthKey(today)
    const lastMonth = prevMonth(month)
    const nights = (from: string) => Array.from({ length: 7 }, (_, i) => s.evening[addDays(from, i)]?.sleepH ?? 0).filter((h) => h >= 7).length
    const values = weekValues({
      // No sleep logged this week, or nobody in People yet: no value, rather than a red “0”.
      sleepNights: Array.from({ length: 7 }, (_, i) => s.evening[addDays(wk, i)]?.sleepH).some((h) => h != null) ? nights(wk) : null,
      contacted: s.people.length > 0 ? contactedSince(s.people, wk) : null,
      savedPct: s.goodIncome > 0 ? savedPct(s.goodIncome, spentByPart(s.txs, month)) : null,
      manual: s.weekly[wk],
    })
    const scores = s.scores[lastMonth] ?? {}
    const tiles = DOMAINS.map((d) => {
      const v = values[d.id]
      return {
        ...d,
        value: v,
        metricText: v === null ? 'Data starts this week' : metricLine(d.id, v),
        target: targetLine(d.id),
        status: v === null ? (d.id === 'body' ? 'From your evening check-in' : d.id === 'relationships' ? 'From People' : 'Add in weekly review') : onTarget(d.id, v) ? 'On target' : 'Below target',
        on: v !== null && onTarget(d.id, v),
        hasValue: v !== null,
        score: scores[d.id] ?? null,
      }
    })
    /** Eight weeks of one domain, oldest first, for the domain screen’s chart. */
    const history = (id: DomainId) => Array.from({ length: 8 }, (_, k) => {
      const ws = addDays(wk, -7 * (7 - k))
      const v = id === 'body' ? nights(ws) : id === 'relationships' ? null : id === 'money' ? null : (s.weekly[ws]?.[id === 'home' ? 'overdue' : id] ?? null)
      return { week: isoWeek(ws), value: v }
    })
    const monthsBack = (id: DomainId, n: number) => { const out: { month: string; score: number | null }[] = []; let m = lastMonth; for (let i = 0; i < n; i++) { out.unshift({ month: m, score: s.scores[m]?.[id] ?? null }); m = prevMonth(m) } return out }
    return { today, week: wk, month, lastMonth, tiles, values, scores, history, monthsBack, focus: s.focus }
  }, [s, now])
}
