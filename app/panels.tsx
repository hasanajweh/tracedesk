import { useRef, useEffect, useState, type ReactNode } from 'react'
import { X, ArrowUpRight, Check, Copy } from 'lucide-react'
import { createCase, runbooks, source, type Ticket, type Code } from '../lib/cases'

export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} onCancel={close} aria-labelledby="dialog-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="dialog-title">{title}</h2>
        <button className="icon" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}

export function NewTicket({ next, add }: { next: number; add: (t: Ticket) => void }) {
  return (
    <form
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault()
        const fields = new FormData(e.currentTarget)
        const read = (key: string) => String(fields.get(key)).trim()
        if (!read('message') || !read('subject')) return
        add(
          createCase({
            name: read('name') || 'Anonymous',
            subject: read('subject'),
            code: read('code') as Code,
            message: read('message'),
            id: next,
            time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
          }),
        )
      }}
    >
      <p>
        Use a fictional or anonymized example. Cases stay in this browser. Leave out customer
        details and secrets.
      </p>
      <label>
        Alias
        <input name="name" placeholder="Anonymous…" maxLength={40} />
      </label>
      <label>
        Subject
        <input name="subject" required pattern=".*\S.*" maxLength={115} dir="auto" />
      </label>
      <label>
        Message
        <textarea
          name="message"
          required
          maxLength={3000}
          dir="auto"
          rows={4}
          onChange={(e) =>
            e.target.setCustomValidity(e.target.value.trim() ? '' : 'Enter a message.')
          }
        />
      </label>
      <label>
        Wallet code
        <select name="code">
          {Object.keys(runbooks).map((code) => (
            <option key={code} value={code}>
              {code === 'unknown' ? 'Unknown or number only' : code}
            </option>
          ))}
        </select>
      </label>
      <div className="actions">
        <button className="primary">Create case</button>
      </div>
    </form>
  )
}

export function Overview({ tickets }: { tickets: Ticket[] }) {
  const open = tickets.filter((t) => !t.done)
  const totals = new Map<string, number>()
  for (const t of open) totals.set(t.code, (totals.get(t.code) ?? 0) + 1)
  return (
    <>
      <p>Local practice cases, including built-in samples. Counts describe this inbox only.</p>
      <h3>
        {open.length} open · {tickets.length - open.length} resolved ·{' '}
        {open.filter((t) => t.priority === 'High').length} high priority open
      </h3>
      <div className="mt-5 space-y-4">
        {Array.from(totals)
          .sort((a, b) => b[1] - a[1])
          .map(([code, count]) => (
            <div key={code}>
              <div className="flex justify-between">
                <code>{code}</code>
                <strong>{count}</strong>
              </div>
              <div className="h-1.5 mt-1 bg-slate-100">
                <div
                  className="h-full bg-blue-600"
                  style={{ width: (count / open.length) * 100 + '%' }}
                />
              </div>
            </div>
          ))}
      </div>
      <p>
        {Array.from(totals.values()).some((count) => count > 1)
          ? 'Repeated codes warrant a closer look. Compare timing, sites and provider before escalating.'
          : 'No repeated codes in the open queue. A single ticket does not establish an outage.'}
      </p>
    </>
  )
}

export function Library() {
  return (
    <>
      <p>
        Six AI Wallet errors and one fallback for incomplete reports. Select a code to see the
        guidance.
      </p>
      {Object.entries(runbooks).map(([code, book]) => (
        <details key={code}>
          <summary>{code}</summary>
          <p>{book.detail}</p>
          <ol className="list-decimal pl-5">
            {book.checks.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </details>
      ))}
      <a
        href={source}
        target="_blank"
        rel="noreferrer"
        className="mt-5 inline-flex items-center gap-1"
      >
        TensorPass wallet reference <ArrowUpRight />
      </a>
    </>
  )
}

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [state, setState] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setState('Copied')
    } catch {
      setState('Select text to copy manually')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState(''), 2400)
  }
  return (
    <button className="primary" onClick={copy} disabled={!value.trim()} aria-live="polite">
      {state === 'Copied' ? <Check /> : <Copy />}
      {state || label}
    </button>
  )
}
