import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FlowScreen, Screen } from '../layout/Screen'
import { Chips, EmptyLine, Field, INPUT, PrimaryButton, TextButton } from '../components/kit'
import { useStore } from '../../logic/store'
import { useNow } from '../../logic/hooks'
import { dayKey } from '../../logic/time'
import { buckets, kr, monthTx, parseWholeKr, signed, spentByPart } from '../../logic/money'
import { monthKey, monthName, shortDay } from '../../logic/calendar'
import type { BudgetPart } from '../../logic/types'

/** 50/30/20 budget and transactions. Boards: “Money”, “Money · desktop”. */
export function Money() {
  const now = useNow()
  const today = dayKey(now)
  const month = monthKey(today)
  const income = useStore((s) => s.income)
  const good = useStore((s) => s.goodIncome)
  const setIncome = useStore((s) => s.setIncome)
  const txs = useStore((s) => s.txs)
  const invalid = income.trim() !== '' && parseWholeKr(income) === null
  const list = monthTx(txs, month)
  const bs = buckets(good, spentByPart(txs, month))
  const dayWord = (d: string) => (d === today ? 'Today' : shortDay(d))

  const budget = (
    <section className="mx-4 mt-4 flex flex-col gap-[14px] rounded-card border border-line bg-surf p-18 desk:mx-0 desk:mt-0 desk:flex-[1_1_360px] desk:gap-4 desk:rounded-feature desk:p-6">
      <h2 className="text-heading font-semibold desk:text-[18px]">50/30/20 budget</h2>
      <div className="flex flex-col gap-[6px]">
        <label htmlFor="income" className="text-small font-medium">Monthly income after tax (kr)</label>
        <input id="income" type="text" inputMode="numeric" value={income} onChange={(e) => setIncome(e.target.value)} aria-invalid={invalid} aria-describedby="income-err"
          className={`h-12 rounded-control bg-bg px-[14px] text-heading font-semibold text-ink ${invalid ? 'border-2 border-ink' : 'border border-field'}`} />
        {invalid && <p id="income-err" className="flex items-center gap-[6px] text-caption leading-[1.4] text-ink"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5v.5" /></svg>Enter your monthly income in kroner, as a whole number.</p>}
      </div>
      {good > 0 && bs.map((b) => (
        <div key={b.part} className="flex flex-col gap-[6px]">
          <div className="flex items-baseline justify-between gap-2"><span className="text-section font-semibold">{b.part} <span className="font-normal text-muted">{b.pct}</span></span><span className="tabular text-small">{kr(b.used)} of {kr(b.budget)}</span></div>
          <div role="img" aria-label={`${b.part}: ${kr(b.used)} of ${kr(b.budget)}`} className="h-2 overflow-hidden rounded-[4px] bg-seg"><div className="h-2 rounded-[4px] bg-pri" style={{ width: `${b.width}%` }} /></div>
          <span className="text-caption text-muted">{b.note}</span>
        </div>
      ))}
    </section>
  )

  return (
    <Screen title="Money" sub={monthName(month)} back={{ to: '/more', label: 'Back to More' }}
      bottom={<div className="px-4 desk:hidden"><Link to="/money/new" className="flex h-[52px] items-center justify-center rounded-button bg-pri text-body font-semibold text-on-pri">Add transaction</Link></div>}>
      <div className="desk:flex desk:flex-wrap desk:items-start desk:gap-6">
        {budget}
        {/* Phone list */}
        <section className="flex flex-col gap-2 px-4 pt-5 desk:hidden">
          <h2 className="px-1 text-section font-semibold">Recent transactions</h2>
          {list.length === 0 ? <EmptyLine>No transactions this month.</EmptyLine> : (
            <ul className="rounded-card border border-line bg-surf [&>li:not(:last-child)]:border-b [&>li]:border-line">
              {list.slice(0, 6).map((t) => (
                <li key={t.id} className="flex min-h-[60px] items-center gap-3 px-4 py-[10px]">
                  <span className="flex flex-1 flex-col gap-[1px]"><span className="text-section font-medium">{t.what}</span><span className="text-caption text-muted">{t.part} · {dayWord(t.date)}</span></span>
                  <span className="tabular text-section font-semibold">{signed(t)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        {/* Desktop table */}
        <section className="hidden min-w-0 flex-col gap-3 desk:flex desk:flex-[2_1_520px]">
          <div className="flex items-center justify-between"><h2 className="text-[18px] font-semibold">Transactions · {monthName(month)}</h2><Link to="/money/new" className="inline-flex h-touch items-center rounded-control bg-pri px-[18px] text-section font-semibold text-on-pri">Add transaction</Link></div>
          {list.length === 0 ? <EmptyLine>No transactions this month.</EmptyLine> : (
            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-0 overflow-clip rounded-card border border-line bg-surf">
                <thead><tr>{[['Date', 'w-[18%]'], ['What', 'w-[42%]'], ['Part', 'w-[20%]'], ['Amount', 'w-[20%] text-right']].map(([h, c]) => <th key={h} scope="col" className={`border-b border-line px-4 py-3 text-left text-[12px] font-semibold text-muted ${c}`}>{h}</th>)}</tr></thead>
                <tbody>{list.map((t, i) => { const td = `px-4 py-[14px] text-section ${i < list.length - 1 ? 'border-b border-line' : ''}`; return (
                  <tr key={t.id}><td className={`${td} text-muted`}>{dayWord(t.date)}</td><th scope="row" className={`${td} text-left font-medium`}>{t.what}</th><td className={td}>{t.part}</td><td className={`${td} tabular text-right font-semibold`}>{signed(t)}</td></tr>
                ) })}</tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </Screen>
  )
}

/** Board: “Add transaction”. */
export function TransactionForm() {
  const today = dayKey(useNow())
  const add = useStore((s) => s.addTx)
  const navigate = useNavigate()
  const [kind, setKind] = useState<'spent' | 'received'>('spent')
  const [amount, setAmount] = useState('')
  const [what, setWhat] = useState('')
  const [part, setPart] = useState<BudgetPart>('Needs')
  const [date, setDate] = useState(today)
  const n = parseWholeKr(amount)
  const bad = amount.trim() !== '' && n === null
  const ok = n !== null && what.trim() !== '' && date !== ''
  return (
    <FlowScreen barTitle="Add transaction" close={() => navigate('/money')}
      bottom={<div className="flex gap-[10px]"><TextButton className="flex-1" onClick={() => navigate('/money')}>Cancel</TextButton><PrimaryButton className="flex-[2]" disabled={!ok} onClick={() => { if (n !== null) { add({ amount: n, what, part, kind, date }); navigate('/money') } }}>Save</PrimaryButton></div>}>
      <div className="flex flex-col gap-[18px] px-5 pt-5">
        <Chips label="Type" options={[{ id: 'spent', label: 'Spent' }, { id: 'received', label: 'Received' }]} value={kind} onChange={setKind} />
        <Field id="amt" label="Amount (kr)">
          <input id="amt" type="text" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={bad} aria-describedby="amt-err" placeholder="e.g. 412" className={`${INPUT} text-title font-semibold`} />
          {bad && <p id="amt-err" className="text-caption text-ink">Enter the amount in whole kroner, without a minus sign.</p>}
        </Field>
        <Field id="what" label="What was it?"><input id="what" type="text" value={what} onChange={(e) => setWhat(e.target.value)} placeholder="e.g. Netto, groceries" className={INPUT} /></Field>
        <Field label="Which part of the budget?"><Chips label="Budget part" options={(['Needs', 'Wants', 'Savings'] as BudgetPart[]).map((p) => ({ id: p, label: p }))} value={part} onChange={setPart} /></Field>
        <Field id="tdate" label="Date"><input id="tdate" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={INPUT} /></Field>
      </div>
    </FlowScreen>
  )
}
