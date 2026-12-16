/** Money: 50/30/20 budget and transactions. Pure; amounts are whole kroner. */
import type { BudgetPart, Transaction } from './types'

export const PARTS: { part: BudgetPart; share: number }[] = [
  { part: 'Needs', share: 0.5 },
  { part: 'Wants', share: 0.3 },
  { part: 'Savings', share: 0.2 },
]

export const kr = (n: number) => `${Math.round(n).toLocaleString('en-GB')} kr`

/** A whole number of kroner, more than zero. */
export function parseWholeKr(text: string): number | null {
  const t = text.trim()
  return /^\d+$/.test(t) && Number(t) > 0 ? Number(t) : null
}

const inMonth = (t: Transaction, month: string) => t.date.startsWith(month) // month = YYYY-MM

/** Spent per part this month. A transfer to savings is counted as savings, signed as received in the list. */
export function spentByPart(txs: Transaction[], month: string): Record<BudgetPart, number> {
  const r: Record<BudgetPart, number> = { Needs: 0, Wants: 0, Savings: 0 }
  for (const t of txs) if (inMonth(t, month) && (t.kind === 'spent' || t.part === 'Savings')) r[t.part] += t.amount
  return r
}

export function buckets(income: number, spent: Record<BudgetPart, number>) {
  return PARTS.map(({ part, share }) => {
    const budget = income * share
    const used = spent[part]
    const left = budget - used
    const note =
      part === 'Savings'
        ? left <= 0 ? 'Target reached this month' : `${kr(left)} still to save`
        : left >= 0 ? `${kr(left)} left this month` : `${kr(-left)} over, worth a look in the weekly review`
    return { part, pct: `${Math.round(share * 100)}%`, used, budget, width: budget ? Math.min(100, (used / budget) * 100) : 0, note }
  })
}

/** Signed amount as listed: spending with a minus sign, money in without. */
export const signed = (t: Transaction) => (t.kind === 'spent' && t.part !== 'Savings' ? `−${kr(t.amount)}` : kr(t.amount))

export const monthTx = (txs: Transaction[], month: string) => txs.filter((t) => inMonth(t, month)).sort((a, b) => b.date.localeCompare(a.date))

/** Share of income saved this month, as a whole percent (Money domain metric). */
export const savedPct = (income: number, spent: Record<BudgetPart, number>) => (income > 0 ? Math.round((spent.Savings / income) * 100) : 0)
