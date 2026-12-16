import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FlowScreen, Screen } from '../layout/Screen'
import { AREA, Chips, EmptyLine, Field, INPUT, PrimaryButton, TextButton } from '../components/kit'
import { Icon } from '../icons'
import { useStore } from '../../logic/store'
import { useNow } from '../../logic/hooks'
import { dayKey } from '../../logic/time'
import { initials, lastContactLabel, metaLine, split } from '../../logic/people'
import { RHYTHMS } from '../../logic/catalog'
import type { Person } from '../../logic/types'

const ADD = 'flex h-12 items-center justify-center rounded-card border-[1.5px] border-dashed border-line text-section font-semibold text-pri-text'

/** People by contact rhythm; due first, never in red. Boards: “People”, “People · desktop”. */
export function People() {
  const now = useNow()
  const today = dayKey(now)
  const ps = useStore((s) => s.people)
  const mark = useStore((s) => s.markContacted)
  const { due, ok } = split(ps, today)
  const Row = ({ p, isDue }: { p: Person; isDue: boolean }) => (
    <li className="flex min-h-[68px] items-center gap-3 py-[10px] pl-[14px] pr-3">
      <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-tint text-small font-bold text-pri-text">{initials(p.name)}</span>
      <span className="flex flex-1 flex-col gap-[1px]"><span className="text-body font-semibold">{p.name}</span><span className="text-caption text-muted">{metaLine(p, today)}</span></span>
      {isDue && <button type="button" onClick={() => mark(p.id)} className="h-touch rounded-[10px] border border-line bg-bg px-[14px] text-small font-semibold text-ink">Contacted</button>}
    </li>
  )
  return (
    <Screen title="People" sub="Who to reach out to, by rhythm" bottom={<div className="px-4 desk:hidden"><Link to="/people/new" className={ADD}>Add person</Link></div>}>
      {/* Phone */}
      <div className="desk:hidden">
        <section className="flex flex-col gap-2 px-4 pt-[18px]">
          <h2 className="flex items-center gap-2 px-1 text-section font-semibold"><Icon name="today" size={18} />Due for contact</h2>
          {due.length ? <ul className="rounded-card border border-line bg-surf [&>li:not(:last-child)]:border-b [&>li]:border-line">{due.map((p) => <Row key={p.id} p={p} isDue />)}</ul> : <EmptyLine>Everyone is up to date.</EmptyLine>}
        </section>
        {ok.length > 0 && (
          <section className="flex flex-col gap-2 px-4 pt-[18px]">
            <h2 className="px-1 text-section font-semibold">Up to date</h2>
            <ul className="rounded-card border border-line bg-surf [&>li:not(:last-child)]:border-b [&>li]:border-line">{ok.map((p) => <Row key={p.id} p={p} isDue={false} />)}</ul>
          </section>
        )}
      </div>
      {/* Desktop: one table, due first */}
      <div className="hidden flex-col gap-3 desk:flex">
        {ps.length === 0 ? <EmptyLine>Everyone is up to date.</EmptyLine> : (
          <table className="w-full border-separate border-spacing-0 overflow-clip rounded-card border border-line bg-surf">
            <thead><tr>{['Name', 'Rhythm', 'Last contact', 'Status', ''].map((h, i) => <th key={i} scope="col" className={`border-b border-line px-4 py-3 text-left text-[12px] font-semibold text-muted ${['w-[28%]', 'w-[20%]', 'w-[18%]', 'w-[20%]', 'w-[14%]'][i]}`}>{h || <span className="sr-only-text">Action</span>}</th>)}</tr></thead>
            <tbody>
              {[...due.map((p) => [p, true] as const), ...ok.map((p) => [p, false] as const)].map(([p, isDue], i, a) => {
                const td = `px-4 py-[14px] text-section ${i < a.length - 1 ? 'border-b border-line' : ''}`
                return (
                  <tr key={p.id}>
                    <th scope="row" className={`${td} text-left font-normal`}><div className="flex items-center gap-3"><span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-tint text-caption font-bold text-pri-text">{initials(p.name)}</span><span className="font-semibold">{p.name}</span></div></th>
                    <td className={td}>{p.rhythm}</td>
                    <td className={td}>{lastContactLabel(p, today)}</td>
                    <td className={td}>{isDue ? <span className="flex items-center gap-[6px]"><Icon name="today" size={16} />Due for contact</span> : <span className="flex items-center gap-[6px] text-muted"><Icon name="check" size={16} stroke={2.4} />Up to date</span>}</td>
                    <td className={`${td} text-right`}>{isDue && <button type="button" onClick={() => mark(p.id)} className="h-10 rounded-[10px] border border-line bg-bg px-[14px] text-small font-semibold text-ink">Contacted</button>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
        <div><Link to="/people/new" className="inline-flex h-touch items-center rounded-control border border-line bg-surf px-4 text-section font-semibold text-ink">Add person</Link></div>
        <p className="text-caption text-muted">Due people are listed first. “Contacted” updates the last-contact date; nothing is ever shown in red.</p>
      </div>
    </Screen>
  )
}

/** Board: “Add person”. */
export function PersonForm() {
  const today = dayKey(useNow())
  const add = useStore((s) => s.addPerson)
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [rhythm, setRhythm] = useState('Monthly')
  const [last, setLast] = useState('')
  const [note, setNote] = useState('')
  const ok = name.trim() !== ''
  return (
    <FlowScreen barTitle="Add person" close={() => navigate('/people')}
      bottom={<div className="flex gap-[10px]"><TextButton className="flex-1" onClick={() => navigate('/people')}>Cancel</TextButton><PrimaryButton className="flex-[2]" disabled={!ok} onClick={() => { add({ name, rhythm, lastContact: last, note }); navigate('/people') }}>Add person</PrimaryButton></div>}>
      <div className="flex flex-col gap-[18px] px-5 pt-5">
        <Field id="pername" label="Name"><input id="pername" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sara" className={INPUT} /></Field>
        <Field label="How often do you want to be in touch?"><Chips label="Contact rhythm" options={RHYTHMS.map((r) => ({ id: r.label, label: r.label }))} value={rhythm} onChange={setRhythm} /></Field>
        <Field id="last" label="Last contact" optional><input id="last" type="date" value={last} max={today} onChange={(e) => setLast(e.target.value)} className={INPUT} /></Field>
        <Field id="pnote" label="Note" optional><textarea id="pnote" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Ask about the new job" className={AREA} /></Field>
      </div>
    </FlowScreen>
  )
}
