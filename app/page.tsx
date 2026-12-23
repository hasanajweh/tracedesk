'use client'

import { useState, useSyncExternalStore, useRef } from 'react'
import {
  Inbox,
  BookOpen,
  ChartNoAxesColumn,
  CircleHelp,
  Plus,
  Search,
  ArrowLeft,
  ListChecks,
  ChevronDown,
  Sparkles,
  CopyCheck,
  BookOpenText,
  ArrowUpRight,
  ArrowRight,
  MessageSquareText,
  StickyNote,
  CircleCheck,
  ChevronsUp,
  Equal,
  ChevronsDown,
  Mail,
  FlaskConical,
  FileText,
  ChevronRight,
  CodeXml,
} from 'lucide-react'
import {
  examples,
  filterCases,
  restore,
  runbooks,
  source,
  template,
  type Ticket,
} from '../lib/cases'
import { Modal, NewTicket, Overview, Library, CopyButton } from './panels'
import Assistant from './assistant'

const storageKey = 'tracedesk:v1'
const panels = {
  new: 'New case',
  guide: 'Workspace guide',
  analytics: 'Inbox analysis',
  library: 'Playbooks',
  ai: 'Draft with AI Connect',
  handoff: 'Engineering handoff',
}
type Panel = keyof typeof panels

function Avatar({ t }: { t: Ticket }) {
  return (
    <span className={'avatar tone' + (t.id % 6)} aria-hidden>
      {t.name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => Array.from(w)[0])
        .join('')
        .toUpperCase()}
    </span>
  )
}

function Priority({ value }: { value: Ticket['priority'] }) {
  const Icon = { High: ChevronsUp, Normal: Equal, Low: ChevronsDown }[value]
  return <Icon className={'severity ' + value} aria-hidden />
}

function Investigation({
  ticket: t,
  update,
  open,
}: {
  ticket: Ticket
  update: (v: Partial<Ticket>) => void
  open: (v: Panel) => void
}) {
  const book = runbooks[t.code]
  return (
    <aside className="investigate" aria-label="Investigation">
      <h2 className="flex items-center gap-2">
        <ListChecks /> Investigation
      </h2>
      <div className="hint">
        <span className="small-label">Wallet code</span>
        <code translate="no">{t.code}</code>
        <h3>{book.title}</h3>
        <p>{book.detail}</p>
        <a
          className="inline-flex items-center gap-1"
          href={source}
          target="_blank"
          rel="noreferrer"
        >
          Wallet reference <ArrowUpRight />
        </a>
      </div>
      <div className="steps">
        <div className="flex items-center justify-between">
          <h3>Triage checklist</h3>
          <span>
            {t.checked.length} / {book.checks.length}
          </span>
        </div>
        <div className="track">
          <div style={{ width: (t.checked.length / book.checks.length) * 100 + '%' }} />
        </div>
        {book.checks.map((step, i) => (
          <label key={step}>
            <input
              type="checkbox"
              checked={t.checked.includes(i)}
              onChange={(e) =>
                update({
                  checked: e.target.checked ? [...t.checked, i] : t.checked.filter((n) => n !== i),
                })
              }
            />
            <span>{step}</span>
          </label>
        ))}
      </div>
      <button className="secondary w-full" onClick={() => open('handoff')}>
        <FileText />
        Prepare handoff
        <ArrowRight className="ml-auto" />
      </button>
    </aside>
  )
}

function Composer({
  ticket: t,
  update,
  open,
}: {
  ticket: Ticket
  update: (v: Partial<Ticket>) => void
  open: (v: Panel) => void
}) {
  const [note, setNote] = useState(false)
  const val = note ? t.note : t.draft
  return (
    <div className={'composer' + (note ? ' note' : '')}>
      <div className="compose-tabs">
        <button aria-pressed={!note} onClick={() => setNote(false)}>
          <MessageSquareText />
          Reply
        </button>
        <button aria-pressed={note} onClick={() => setNote(true)}>
          <StickyNote />
          Internal note
        </button>
      </div>
      <textarea
        autoComplete="off"
        name={note ? 'note' : 'reply'}
        aria-label={note ? 'Internal note' : 'Reply draft'}
        dir="auto"
        maxLength={6000}
        rows={6}
        placeholder={note ? 'Record your checks, evidence and unknowns…' : 'Write a reply…'}
        value={val}
        onChange={(e) => update(note ? { note: e.target.value } : { draft: e.target.value })}
      />
      <div className="compose-actions">
        {!note && (
          <>
            <button className="ai" onClick={() => open('ai')}>
              <Sparkles />
              Draft with AI
            </button>
            <button
              className="template"
              onClick={() => update({ draft: append(t.draft, template(t)) })}
              disabled={t.draft.includes(template(t)) || t.draft.length > 5300}
            >
              <BookOpenText />
              Template
            </button>
          </>
        )}
        {note && <span>Private to this browser</span>}
        <CopyButton key={String(note)} value={val} label={note ? 'Copy note' : 'Copy reply'} />
      </div>
    </div>
  )
}

function append(before: string, after: string) {
  return before.trim() ? before + '\n\n' + after : after
}

function handoff(t: Ticket) {
  return [
    'TD-' + t.id + ' · ' + t.subject,
    t.sample ? 'Synthetic exercise' : 'Local practice case',
    'Reported symptom: ' + t.message,
    'Code: ' + t.code,
    'Priority: ' + t.priority,
    'Checks marked complete: ' +
      (t.checked.map((i) => runbooks[t.code].checks[i]).join(', ') || 'None'),
    'Investigation notes: ' + (t.note.trim() || 'None recorded'),
    'Still to check: ' +
      (runbooks[t.code].checks.filter((_, i) => !t.checked.includes(i)).join(', ') ||
        'Confirm outcome'),
    'Reference: ' + source,
  ].join('\n\n')
}

const subscribe = () => () => {}
export default function Home() {
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
  return ready ? (
    <Workspace />
  ) : (
    <p role="status" className="empty">
      Loading cases…
    </p>
  )
}

function Workspace() {
  const [initial] = useState(() => {
    try {
      return { rows: restore(localStorage.getItem(storageKey)), failed: false }
    } catch {
      return { rows: examples, failed: true }
    }
  })
  const [tickets, setTickets] = useState(initial.rows)
  const [selected, select] = useState(1042)
  const [resolved, setResolved] = useState(() => initial.rows.every((row) => row.done))
  const [query, search] = useState('')
  const [detail, showDetail] = useState(false)
  const [panel, open] = useState<Panel | null>(null)
  const [storage, setStorage] = useState(initial.failed ? 'failed' : 'saved')
  const searchRef = useRef<HTMLInputElement>(null)
  const caseTitle = useRef<HTMLHeadingElement>(null)
  const visible = filterCases(tickets, resolved, query)
  const t = visible.find((row) => row.id === selected) ?? visible[0]
  function save(next: Ticket[]) {
    setTickets(next)
    if (storage === 'failed') return
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      setStorage('failed')
    }
  }
  function update(patch: Partial<Ticket>) {
    save(tickets.map((row) => (row.id === t.id ? { ...row, ...patch } : row)))
  }
  function choose(id: number) {
    select(id)
    showDetail(true)
    requestAnimationFrame(() => caseTitle.current?.focus({ preventScroll: true }))
  }
  function back() {
    showDetail(false)
    requestAnimationFrame(() => searchRef.current?.focus())
  }
  return (
    <div className={'shell' + (detail ? ' detail' : '')}>
      <a href="#case" className="skip" onClick={() => showDetail(true)}>
        Skip to case
      </a>
      <nav className="rail" aria-label="Workspace">
        <svg className="mark" aria-label="TraceDesk" role="img" viewBox="0 0 40 40">
          <rect width="40" height="40" rx="10" fill="#4264f7" />
          <path d="M7 9h29l-5 6H15L7 24zm11 9h8L15 32H7z" fill="white" />
        </svg>
        <button aria-label="Inbox" title="Inbox" aria-current="page" onClick={back}>
          <Inbox />
        </button>
        <button
          aria-label="Inbox analysis"
          title="Inbox analysis"
          onClick={() => open('analytics')}
        >
          <ChartNoAxesColumn />
        </button>
        <button aria-label="Playbooks" title="Playbooks" onClick={() => open('library')}>
          <BookOpen />
        </button>
        <button
          className="help"
          aria-label="Workspace guide"
          title="Workspace guide"
          onClick={() => open('guide')}
        >
          <CircleHelp />
        </button>
        <span className="owner" title="Hasan Ajweh">
          HA
        </span>
      </nav>
      <section className="queue" aria-label="Support inbox">
        <header className="brand">
          <strong translate="no">TraceDesk</strong>
          <span>
            <FlaskConical />
            Practice
          </span>
        </header>
        <div className="filters">
          <div className="flex justify-between items-center">
            <h1>Inbox</h1>
            <button
              aria-label="New case"
              title="New case"
              className="primary add"
              onClick={() => open('new')}
            >
              <Plus />
            </button>
          </div>
          <div className="search">
            <Search />
            <input
              name="search"
              autoComplete="off"
              ref={searchRef}
              type="search"
              placeholder="Search cases…"
              aria-label="Search cases"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          <div className="status-tabs">
            {[false, true].map((done) => (
              <button
                key={String(done)}
                aria-pressed={resolved === done}
                onClick={() => {
                  setResolved(done)
                  select(-1)
                }}
              >
                {done ? 'Resolved' : 'Open'}{' '}
                <span>{tickets.filter((row) => row.done === done).length}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="items">
          {visible.map((row) => (
            <button
              key={row.id}
              className="item"
              aria-current={t.id === row.id ? 'true' : undefined}
              onClick={() => choose(row.id)}
            >
              <Avatar t={row} />
              <span className="min-w-0">
                <span className="rowmeta">
                  <b dir="auto" className="truncate">
                    {row.name}
                  </b>
                  <span>{row.time}</span>
                </span>
                <strong dir="auto" className="block truncate">
                  {row.subject}
                </strong>
                <span className="preview block truncate" dir="auto">
                  {row.message.replace(/^Hi there,\s*/, '')}
                </span>
                <span className="ticketid">
                  <Priority value={row.priority} />
                  <span className="sr-only">{row.priority} priority</span>TD-{row.id}
                </span>
              </span>
            </button>
          ))}
          {!t && (
            <div className="empty">
              <Inbox />
              <h2>
                {query ? 'No matching cases' : 'No ' + (resolved ? 'resolved' : 'open') + ' cases'}
              </h2>
              {query && (
                <button className="secondary" onClick={() => search('')}>
                  Clear search
                </button>
              )}
            </div>
          )}
        </div>
        {storage === 'failed' && (
          <p role="alert" className="warn">
            Browser storage unavailable or unreadable. Changes are temporary.
          </p>
        )}
      </section>
      {t ? (
        <main id="case" key={t.id}>
          <header className="bar">
            <button className="icon back" aria-label="Back to inbox" onClick={back}>
              <ArrowLeft />
            </button>
            <span className="crumb">
              Inbox <ChevronRight />
            </span>
            <b>TD-{t.id}</b>
            <span className={'status' + (t.done ? ' done' : '')}>
              {t.done ? 'Resolved' : 'Open'}
            </span>
            <label className="select ml-auto">
              <Priority value={t.priority} />
              <select
                name="priority"
                aria-label="Priority"
                value={t.priority}
                onChange={(e) => update({ priority: e.target.value as Ticket['priority'] })}
              >
                <option>High</option>
                <option>Normal</option>
                <option>Low</option>
              </select>
              <ChevronDown />
            </label>
            <button
              className="secondary resolve"
              onClick={() => {
                update({ done: !t.done })
                select(t.id)
                setResolved(!t.done)
              }}
            >
              <CircleCheck />
              {t.done ? 'Reopen' : 'Resolve'}
            </button>
          </header>
          <div className="body">
            <article>
              <h1 tabIndex={-1} ref={caseTitle} dir="auto">
                {t.subject}
              </h1>
              <div className="byline">
                <Avatar t={t} />
                <div>
                  <h2 dir="auto">{t.name}</h2>
                  <span className="inline-flex gap-1.5 items-center">
                    <Mail />
                    {t.sample ? 'Sample email' : 'Local case'}
                  </span>
                </div>
                <span className="ml-auto">{t.time}</span>
              </div>
              <p className="message" dir="auto">
                {t.message}
              </p>
              {t.code !== 'unknown' && (
                <div className="trace">
                  <CodeXml />
                  <code translate="no">{t.code}</code>
                  <span>Reported code</span>
                </div>
              )}
              <Composer ticket={t} update={update} open={open} />
              <div className="saved" role="status">
                {storage === 'failed' ? (
                  'Temporary session · Changes won’t persist'
                ) : (
                  <>
                    <CopyCheck />
                    Saved in this browser
                  </>
                )}
              </div>
            </article>
            <Investigation ticket={t} update={update} open={open} />
          </div>
        </main>
      ) : (
        <main id="case" className="empty">
          <Search />
          Choose a case from the inbox.
        </main>
      )}
      {panel && (
        <Modal title={panels[panel]} close={() => open(null)}>
          {panel === 'new' && (
            <NewTicket
              next={Math.max(...tickets.map((row) => row.id)) + 1}
              add={(row) => {
                save([row, ...tickets])
                search('')
                setResolved(false)
                choose(row.id)
                open(null)
              }}
            />
          )}
          {panel === 'library' && <Library />}
          {panel === 'analytics' && <Overview tickets={tickets} />}
          {panel === 'ai' && t && (
            <Assistant
              ticket={t}
              insert={(text) => {
                update({ draft: append(t.draft, text) })
                open(null)
              }}
            />
          )}
          {panel === 'handoff' && t && (
            <>
              <p>Review the notes and remove sensitive details before sharing. Nothing is sent.</p>
              <textarea readOnly rows={11} aria-label="Handoff preview" value={handoff(t)} />
              <div className="actions">
                <CopyButton value={handoff(t)} label="Copy handoff" />
              </div>
            </>
          )}
          {panel === 'guide' && (
            <>
              <p>
                TraceDesk is a local practice inbox. Start with Maya’s 429 report. Compare the code
                with the playbook and mark only the checks you’ve made.
              </p>
              <p>
                Write your reasoning in an internal note. Draft a response yourself, use a template
                or try AI Connect on a sample. Copying a reply or resolving a case never sends a
                message.
              </p>
              <p>
                Use fictional data only. This browser stores your cases until you clear site data.
                Drafts from AI need human review.
              </p>
            </>
          )}
        </Modal>
      )}
    </div>
  )
}
