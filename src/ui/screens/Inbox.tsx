import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Screen } from '../layout/Screen'
import { Segmented } from '../components/Segmented'
import { Icon } from '../icons'
import { useInboxView, useNow, type InboxView } from '../../logic/hooks'
import { ItemPanel } from './InboxItem'

const VIEWS: { id: InboxView; label: string }[] = [
  { id: 'inbox', label: 'Inbox' },
  { id: 'task', label: 'Tasks' },
  { id: 'note', label: 'Notes' },
]

/** Inbox · Tasks · Notes. Phone: list, rows open the item screen. Desktop: list + item pane. Boards: “Inbox”, “Inbox · desktop”. */
export function Inbox() {
  const now = useNow()
  const [kind, setKind] = useState<InboxView>('inbox')
  const { rows, copy } = useInboxView(kind, now)
  const { id } = useParams()
  const navigate = useNavigate()
  const selected = id ?? rows[0]?.id

  return (
    <Screen title="Inbox" sub="Cleared in your evening check-in">
      <div className="desk:flex desk:flex-wrap desk:items-start desk:gap-6">
        <section className="flex min-w-0 flex-col gap-3 desk:flex-[1_1_380px]">
          <div className="mx-4 mt-4 desk:mx-0 desk:mt-0 desk:w-[360px] desk:max-w-full">
            <Segmented label="Memory" options={VIEWS} value={kind} onChange={(k) => { setKind(k); navigate('/inbox') }} />
          </div>
          {rows.length === 0 ? (
            kind === 'inbox' ? (
              <div className="mx-4 flex flex-col items-center gap-[6px] rounded-card border-[1.5px] border-dashed border-line px-4 py-7 text-center desk:mx-0">
                <p className="text-body font-semibold">Nothing here yet</p>
                <p className="text-small text-muted">Capture anything, anytime.</p>
              </div>
            ) : (
              <p className="mx-4 rounded-card border-[1.5px] border-dashed border-line p-4 text-center text-small text-muted desk:mx-0">{copy.empty}</p>
            )
          ) : (
            <>
              <ul className="mx-4 rounded-card border border-line bg-surf desk:mx-0">
                {rows.map((r, i) => (
                  <li key={r.id} className={i < rows.length - 1 ? 'border-b border-line' : ''}>
                    {/* Phone: open the item screen. */}
                    <Link to={`/inbox/${r.id}`} className="flex min-h-[60px] items-center gap-3 py-[10px] pl-4 pr-3 text-ink desk:hidden">
                      <span className="flex flex-1 flex-col gap-[2px]">
                        <span className="text-section font-medium leading-[1.35]">{r.title}</span>
                        {r.meta && <span className="text-caption text-muted">{r.meta}</span>}
                      </span>
                      <Icon name="chevron" size={18} className="text-muted" />
                    </Link>
                    {/* Desktop: select into the pane. */}
                    <button
                      type="button"
                      aria-pressed={r.id === selected}
                      onClick={() => navigate(`/inbox/${r.id}`)}
                      className={`hidden min-h-[60px] w-full flex-col gap-[2px] px-4 py-[10px] text-left desk:flex ${r.id === selected ? 'bg-tint' : ''}`}
                    >
                      <span className="text-section font-medium">{r.title}</span>
                      {r.meta && <span className="text-caption text-muted">{r.meta}</span>}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="px-5 text-caption leading-[1.45] text-muted desk:px-0">{copy.hint}</p>
            </>
          )}
        </section>
        {selected && rows.length > 0 && (
          <section aria-label="Selected item" className="hidden min-w-0 desk:block desk:flex-[1_1_420px]">
            <ItemPanel id={selected} desktop onDone={() => navigate('/inbox')} />
          </section>
        )}
      </div>
    </Screen>
  )
}
