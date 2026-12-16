import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { FlowScreen, Screen } from '../layout/Screen'
import { Segmented } from '../components/Segmented'
import { AREA, Caps, Chips, EmptyLine, Field, INPUT, LimitDots, PrimaryButton, SecondaryButton, TextButton } from '../components/kit'
import { useStore } from '../../logic/store'
import { activeCount, byStatus, canCreate, hasRoom, limitLine, STATUS_LABEL } from '../../logic/projects'
import { DOMAINS, domainById, type DomainId } from '../../logic/catalog'
import { shortDay } from '../../logic/calendar'
import type { ProjectStatus } from '../../logic/types'

const TABS: { id: ProjectStatus; label: string }[] = [{ id: 'active', label: 'Active' }, { id: 'paused', label: 'Paused' }, { id: 'done', label: 'Done' }]

/** Projects: Active · Paused · Done, max 3 active. Boards: “Projects”, “Projects · desktop”. */
export function Projects() {
  const ps = useStore((s) => s.projects)
  const [tab, setTab] = useState<ProjectStatus>('active')
  const [sheet, setSheet] = useState(false)
  const navigate = useNavigate()
  const list = byStatus(ps, tab)
  const add = () => (hasRoom(ps) ? navigate('/projects/new') : setSheet(true))
  return (
    <Screen title="Projects" sub="One outcome and one next action each"
      bottom={<div className="px-4 desk:hidden"><PrimaryButton onClick={add}>Add project</PrimaryButton></div>}>
      <div className="flex flex-col gap-3 desk:gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4 px-4 pt-4 desk:px-0 desk:pt-0">
          <div className="w-full desk:w-[360px]"><Segmented label="Project status" options={TABS} value={tab} onChange={setTab} /></div>
          <div className="flex items-center gap-[10px] px-1 text-small text-muted"><LimitDots used={activeCount(ps)} />{limitLine(ps)}</div>
        </div>
        <div className="grid gap-[10px] px-4 desk:grid-cols-[repeat(auto-fill,minmax(340px,1fr))] desk:gap-4 desk:px-0">
          {list.length === 0 && <EmptyLine>No {STATUS_LABEL[tab].toLowerCase()} projects.</EmptyLine>}
          {list.map((p) => (
            <Link key={p.id} to={`/projects/${p.id}`} className="flex flex-col gap-[10px] rounded-card border border-line bg-surf p-4 text-ink desk:gap-3 desk:p-5">
              <span className="flex items-center justify-between gap-2"><span className="text-heading font-semibold desk:text-[18px]">{p.title}</span><span className="rounded-full bg-seg px-[10px] py-[3px] text-[12px] font-semibold text-muted">{STATUS_LABEL[p.status]}</span></span>
              <span className="flex flex-col gap-[2px]"><span className="text-[12px] font-semibold text-muted">Outcome</span><span className="text-small leading-[1.4] desk:text-section">{p.outcome || '—'}</span></span>
              <span className="flex flex-col gap-[2px]"><span className="text-[12px] font-semibold text-muted">{p.status === 'done' ? 'Finished' : 'Next action'}</span><span className="text-small font-medium desk:text-section">{p.status === 'done' ? (p.finishedAt ? shortDay(p.finishedAt) : '') : p.next || 'Not set'}</span></span>
            </Link>
          ))}
          {tab === 'active' && (
            <button type="button" onClick={add} className="hidden min-h-[180px] items-center justify-center rounded-card border-[1.5px] border-dashed border-line text-section font-semibold text-pri-text desk:flex">Add project</button>
          )}
        </div>
      </div>
      {sheet && <LimitSheet onClose={() => setSheet(false)} />}
    </Screen>
  )
}

/** Shown instead of the form when three projects are active. Component: “Bottom sheet · 4th project”. */
export function LimitSheet({ onClose, fromItem }: { onClose: () => void; fromItem?: string }) {
  const navigate = useNavigate()
  const sortItem = useStore((s) => s.sortItem)
  return (
    <div className="fixed inset-0 z-40" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="absolute inset-0 bg-[rgba(8,10,14,0.45)]" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-labelledby="limit-t" className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[480px] flex-col gap-[10px] rounded-t-feature bg-surf p-4 safe-b shadow-sheet">
        <p id="limit-t" className="text-heading font-semibold">You have 3 active projects</p>
        <p className="text-small leading-[1.45] text-muted">Finish or pause one to start this. Or keep the idea as a note for later.</p>
        <PrimaryButton onClick={() => { onClose(); navigate('/projects') }}>Pause a project</PrimaryButton>
        <SecondaryButton onClick={() => { if (fromItem) sortItem(fromItem, 'note'); onClose(); navigate(fromItem ? '/inbox' : '/projects') }}>Save idea as a note</SecondaryButton>
        <TextButton className="h-touch" onClick={onClose}>Cancel</TextButton>
      </div>
    </div>
  )
}

/** One project. Board: “Project detail”. */
export function ProjectDetail() {
  const { id } = useParams()
  const p = useStore((s) => s.projects.find((x) => x.id === id))
  const ps = useStore((s) => s.projects)
  const finishNext = useStore((s) => s.finishNext)
  const setNext = useStore((s) => s.setNext)
  const setStatus = useStore((s) => s.setProjectStatus)
  const [draft, setDraft] = useState('')
  const [sheet, setSheet] = useState(false)
  if (!p) return <Navigate to="/projects" replace />
  const editing = !p.next && p.status !== 'done'
  const ok = draft.trim() !== ''
  const sub = [STATUS_LABEL[p.status] + ' project', p.domain ? domainById(p.domain).name : null, `started ${shortDay(p.startedAt)}`].filter(Boolean).join(' · ')
  return (
    <Screen title={p.title} sub={sub} back={{ to: '/projects', label: 'Back to Projects' }}
      bottom={<div className="flex gap-[10px] px-4 desk:max-w-[640px] desk:px-0">
        {p.status === 'active' && <SecondaryButton className="flex-1" onClick={() => setStatus(p.id, 'paused')}>Pause project</SecondaryButton>}
        {p.status === 'paused' && <SecondaryButton className="flex-1" onClick={() => (hasRoom(ps) ? setStatus(p.id, 'active') : setSheet(true))}>Make active</SecondaryButton>}
        {p.status !== 'done' && <SecondaryButton className="flex-1" onClick={() => setStatus(p.id, 'done')}>Mark done</SecondaryButton>}
      </div>}>
      <div className="flex flex-col gap-3 px-4 pt-4 desk:max-w-[640px] desk:px-0 desk:pt-0">
        <section className="flex flex-col gap-[6px] rounded-card border border-line bg-surf p-4"><Caps>OUTCOME</Caps><p className="text-body leading-[1.45]">{p.outcome || '—'}</p></section>
        {p.status !== 'done' && (
          <section className="flex flex-col gap-[10px] rounded-feature bg-tint p-18">
            <Caps tone="pri">NEXT ACTION</Caps>
            {editing ? (
              <>
                <Field id="nextin" label="What is the very next step?"><input id="nextin" type="text" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="e.g. Book a review meeting" className={INPUT} /></Field>
                <PrimaryButton disabled={!ok} onClick={() => { setNext(p.id, draft); setDraft('') }}>Save next action</PrimaryButton>
              </>
            ) : (
              <>
                <p className="text-[18px] font-semibold">{p.next}</p>
                <PrimaryButton onClick={() => finishNext(p.id)}>Done, pick the next one</PrimaryButton>
              </>
            )}
          </section>
        )}
        <section className="flex flex-col gap-2">
          <h2 className="px-1 text-section font-semibold">Done so far</h2>
          {p.log.length === 0 ? <EmptyLine>Finished next actions appear here.</EmptyLine> : (
            <ul className="rounded-card border border-line bg-surf">
              {[...p.log].reverse().map((l, i, a) => (
                <li key={i} className={`flex min-h-[52px] items-center justify-between gap-3 px-4 py-2 ${i < a.length - 1 ? 'border-b border-line' : ''}`}><span className="text-section">{l.text}</span><span className="whitespace-nowrap text-caption text-muted">{shortDay(l.date)}</span></li>
              ))}
            </ul>
          )}
        </section>
      </div>
      {sheet && <LimitSheet onClose={() => setSheet(false)} />}
    </Screen>
  )
}

/** New project, checking the limit first. Board: “New project”. `?from=<item>` turns an inbox item into the project. */
export function ProjectForm() {
  const ps = useStore((s) => s.projects)
  const items = useStore((s) => s.items)
  const create = useStore((s) => s.createProject)
  const removeItem = useStore((s) => s.removeItem)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const from = params.get('from')
  const back = params.get('back') === 'evening' ? '/evening?step=1' : from ? '/inbox' : '/projects'
  const fromItem = items.find((i) => i.id === from)
  const [name, setName] = useState(fromItem?.title ?? '')
  const [outcome, setOutcome] = useState('')
  const [next, setNextText] = useState('')
  const [dom, setDom] = useState<DomainId | null>(null)
  if (!hasRoom(ps)) return <LimitSheet onClose={() => navigate(back)} fromItem={from ?? undefined} />
  const ok = canCreate(name, next)
  const used = activeCount(ps)
  const save = () => {
    const id = create({ title: name, outcome, next, domain: dom })
    if (!id) return
    if (from) removeItem(from)
    navigate(back === '/projects' ? `/projects/${id}` : back)
  }
  return (
    <FlowScreen barTitle="New project" close={() => navigate(back)}
      bottom={<div className="flex gap-[10px]"><TextButton className="flex-1" onClick={() => navigate(back)}>Cancel</TextButton><PrimaryButton className="flex-[2]" disabled={!ok} onClick={save}>Start project</PrimaryButton></div>}>
      <div className="flex flex-col gap-[18px] px-5 pt-5">
        <div className="flex items-center gap-[10px] text-small text-muted"><LimitDots used={used} />This will be your {['first', 'second', 'third'][used]} active project.</div>
        <Field id="pname" label="Project name"><input id="pname" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Repaint the hall" className={INPUT} /></Field>
        <Field id="pout" label="What does done look like?" hint="One outcome per project keeps it finishable."><textarea id="pout" rows={3} value={outcome} onChange={(e) => setOutcome(e.target.value)} placeholder="One clear outcome, e.g. Hall painted and furniture back by 31 January" className={AREA} /></Field>
        <Field id="pnext" label="What is the very next step?"><input id="pnext" type="text" value={next} onChange={(e) => setNextText(e.target.value)} placeholder="e.g. Pick a colour at the shop" className={INPUT} /></Field>
        <Field label="Life domain"><Chips label="Life domain" options={DOMAINS.map((d) => ({ id: d.id, label: d.name }))} value={dom} onChange={setDom} /></Field>
      </div>
    </FlowScreen>
  )
}
