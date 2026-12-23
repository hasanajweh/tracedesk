import { useEffect, useState, useRef } from 'react'
import type { AiConnect, ConnectionState } from '@tensorpass/aiconnect'
import { draftMessages } from '../lib/assistant'
import { examples, type Ticket } from '../lib/cases'

let instance: Promise<AiConnect> | undefined
function getClient() {
  instance ??= import('@tensorpass/aiconnect')
    .then(
      ({ AiConnect }) =>
        new AiConnect({ siteKey: process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY, freeAnswers: false }),
    )
    .catch((error) => {
      instance = undefined
      throw error
    })
  return instance
}

export default function Assistant({
  ticket,
  insert,
}: {
  ticket: Ticket
  insert: (value: string) => void
}) {
  const [state, setState] = useState<ConnectionState>({ status: 'checking' })
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const controller = useRef<AbortController | null>(null)
  const client = useRef<AiConnect | null>(null)
  useEffect(() => {
    let current = true
    let unsubscribe: (() => void) | undefined
    getClient()
      .then((c) => {
        if (!current) return
        client.current = c
        setState(c.state)
        unsubscribe = c.subscribe(setState)
      })
      .catch(() =>
        setError('AI Connect could not load. Close this window and try again, or use a template.'),
      )
    return () => {
      current = false
      unsubscribe?.()
      controller.current?.abort()
    }
  }, [])
  const sample = examples.find((row) => row.id === ticket.id && ticket.sample)
  if (!sample)
    return (
      <p>
        AI drafts are limited to the built-in examples. Use a local template for your own cases.
      </p>
    )
  async function generate() {
    if (state.status !== 'connected' || !sample) return
    const request = new AbortController()
    controller.current = request
    setBusy(true)
    setError('')
    const timer = setTimeout(() => request.abort(), 45000)
    try {
      const response = await state.session.chat({
        messages: draftMessages(sample),
        signal: request.signal,
      })
      if (
        request.signal.aborted ||
        !response.message.content.trim() ||
        response.finishReason !== 'stop'
      )
        throw Error()
      setResult(response.message.content)
    } catch {
      setError('No complete reply came back. Check your wallet, try again or use a template.')
    } finally {
      clearTimeout(timer)
      setBusy(false)
    }
  }
  return (
    <>
      <p>
        Generate a draft sends the sample message, wallet code and troubleshooting guidance to your
        connected AI provider. Your notes and drafts stay here. Your plan limits may apply.
      </p>
      <div className="notice" role="status">
        {error ||
          {
            connected: 'Wallet connected. Review the suggestion before using it.',
            checking: 'Looking for AI Wallet…',
            connecting: 'Approve this site in AI Wallet…',
            signingIn: 'Finish signing in…',
            disconnected: 'Connect your AI Wallet to continue.',
            error: 'Connection failed. Check your wallet and try again.',
            noWallet:
              'AI Wallet was not detected. Install the extension and reload, or close this window and use a local template.',
          }[state.status]}
      </div>
      {result && (
        <p dir="auto" className="whitespace-pre-wrap">
          {result}
        </p>
      )}
      <div className="actions">
        {state.status === 'noWallet' && (
          <a href="https://tensorpass.app/download" target="_blank" rel="noreferrer">
            Get AI Wallet ↗
          </a>
        )}
        {['disconnected', 'error'].includes(state.status) && (
          <button
            className="primary"
            onClick={() => {
              setError('')
              client.current?.connect().catch(() => setError('Check your wallet and retry.'))
            }}
          >
            Connect wallet
          </button>
        )}
        {state.status === 'connected' && (
          <button disabled={busy} className="secondary" onClick={generate}>
            {busy ? 'Drafting…' : 'Generate a draft'}
          </button>
        )}
        {result && (
          <button className="primary" disabled={busy} onClick={() => insert(result)}>
            Insert suggestion
          </button>
        )}
      </div>
    </>
  )
}
