import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Screen } from '../layout/Screen'
import { Icon } from '../icons'
import { useItem, useNow } from '../../logic/hooks'
import { useStore } from '../../logic/store'
import { activeCount, MAX_ACTIVE } from '../../logic/projects'

const PRI = 'flex h-[52px] items-center justify-center rounded-button bg-pri text-body font-semibold text-on-pri'
const SEC = 'flex h-12 items-center justify-center gap-2 rounded-button border border-line bg-transparent text-section font-semibold text-ink'

/** The item card with its actions. Used full-screen on phone and as the right pane on desktop. */
export function ItemPanel({ id, desktop = false, onDone }: { id: string; desktop?: boolean; onDone: () => void }) {
  const now = useNow()
  const found = useItem(id, now)
  const sortItem = useStore((s) => s.sortItem)
  const removeItem = useStore((s) => s.removeItem)
  const setNote = useStore((s) => s.setItemNote)
  const used = activeCount(useStore((s) => s.projects))
  if (!found) return null
  const { item, captured } = found
  const act = (fn: () => void) => () => { fn(); onDone() }
  const actions = (
    <>
      {item.kind !== 'task' && <button type="button" onClick={act(() => sortItem(item.id, 'task'))} className={desktop ? 'h-touch rounded-control bg-pri px-[18px] text-section font-semibold text-on-pri' : PRI}>Make it a task</button>}
      <Link to={`/projects/new?from=${item.id}`} className={desktop ? 'flex h-touch items-center gap-2 rounded-control border border-line bg-surf px-4 text-section font-semibold text-ink' : SEC}>
        {desktop && <Icon name="projects" size={18} />}Start a project{desktop ? '' : ` · ${used} of ${MAX_ACTIVE} active`}
      </Link>
      {item.kind !== 'note' && <button type="button" onClick={act(() => sortItem(item.id, 'note'))} className={desktop ? 'flex h-touch items-center gap-2 rounded-control border border-line bg-surf px-4 text-section font-semibold text-ink' : SEC}>{desktop && <Icon name="charter" size={18} />}Keep as a note</button>}
      <button type="button" onClick={act(() => removeItem(item.id))} className={desktop ? 'h-touch rounded-control border border-line bg-surf px-4 text-section font-semibold text-ink' : SEC}>Mark done</button>
      <button type="button" onClick={act(() => removeItem(item.id))} className={desktop ? 'h-touch rounded-control px-4 text-section font-semibold text-muted' : 'flex h-touch items-center justify-center text-body font-semibold text-muted'}>Delete</button>
    </>
  )
  return (
    <div className={`flex flex-col gap-[14px] rounded-feature border border-line bg-surf ${desktop ? 'gap-[18px] p-7' : 'mx-4 mt-4 p-18'}`}>
      {desktop && <p className="text-caption text-muted">{captured}</p>}
      <p className={desktop ? 'text-[24px] font-bold leading-[1.3]' : 'text-title font-semibold leading-[1.3]'}>{item.title}</p>
      <div className="flex flex-col gap-[6px]">
        <label htmlFor={`note-${item.id}`} className="text-small font-semibold">Note <span className="font-normal text-muted">(optional)</span></label>
        <textarea
          id={`note-${item.id}`}
          rows={3}
          value={item.note}
          onChange={(e) => setNote(item.id, e.target.value)}
          placeholder={desktop ? 'Add detail if it helps future you' : 'Add detail if it helps future you'}
          className="w-full resize-y rounded-control border border-field bg-surf px-[14px] py-3 text-body leading-[1.45] text-ink desk:bg-bg"
        />
      </div>
      <div className="flex flex-col gap-2">
        <p className={desktop ? 'text-caption font-semibold text-muted' : 'text-[12px] font-semibold tracking-[0.02em] text-muted'}>{desktop ? 'What is it?' : 'WHAT IS IT?'}</p>
        <div className={desktop ? 'flex flex-wrap gap-2' : 'flex flex-col gap-2'}>{actions}</div>
      </div>
      <p className="text-caption leading-[1.45] text-muted">Or leave it: your evening check-in will ask about it.</p>
    </div>
  )
}

/** Phone item screen. Board: “Inbox item”. */
export function InboxItem() {
  const { id } = useParams()
  const now = useNow()
  const found = useItem(id, now)
  const navigate = useNavigate()
  if (!found) return <Navigate to="/inbox" replace />
  return (
    <Screen title="Inbox item" sub={found.captured} back={{ to: '/inbox', label: 'Back to Inbox' }}>
      <ItemPanel id={found.item.id} onDone={() => navigate('/inbox')} />
    </Screen>
  )
}
