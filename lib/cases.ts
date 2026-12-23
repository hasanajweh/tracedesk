export const runbooks = {
  unknown: {
    title: 'Confirm the error code',
    detail:
      'A status number alone can have several causes. Ask for the exact wording before recommending a fix.',
    checks: [
      'Record the exact message',
      'Check the scope and timing',
      'Match the code to the docs',
    ],
    reply:
      'Could you share the exact error text, the approximate time it appeared and whether it happens on other sites too? Please leave out personal details and keys.',
  },
  site_busy: {
    title: 'Check simultaneous chats',
    detail:
      'Too many chats are active or starting at once. A 429 can also mean a plan or site limit. The site_busy code narrows it down.',
    checks: [
      'Confirm the site_busy code',
      'Check for other active chats',
      'Retry a single request after a pause',
    ],
    reply:
      'The message points to too many chats running or starting at once. It doesn’t mean you need to upgrade your plan. Let any active replies finish, wait a minute, then try one message. If it still fails, what time did you try and were any other chats active?',
  },
  wallet_updated: {
    title: 'Reconnect after an update',
    detail:
      'An extension update can disconnect an open tab. A fresh page should re-establish the connection.',
    checks: [
      'Confirm the extension updated',
      'Save any unsent text',
      'Reload and check the connection',
    ],
    reply:
      'An extension update can disconnect tabs that were already open. Save any unsent text, then reload the affected page. If it still asks you to reload, which browser and extension version are you using?',
  },
  account_signed_out: {
    title: 'Check the account session',
    detail:
      'The provider rejected the current sign-in. Check whether this affects one account or several.',
    checks: [
      'Identify the affected provider',
      'Verify the sign-in in AI Wallet',
      'Try a new message',
    ],
    reply:
      'It looks like the provider couldn’t confirm your session. Please open AI Wallet and sign back in to the affected account, then try a new message. If it fails, let me know which provider you used. No sign-in codes or passwords are needed.',
  },
  answer_interrupted: {
    title: 'Check where the reply stopped',
    detail:
      'The answer ended unexpectedly. Verify any actions before attempting a retry to avoid duplicate work.',
    checks: [
      'Record when the reply stopped',
      'Check for completed actions',
      'Compare with a short text request',
    ],
    reply:
      'It sounds like your reply stopped mid-answer. If the request involved an action, please check whether it completed before retrying it. Does the same thing happen with a short, text-only question?',
  },
  conversation_too_long: {
    title: 'Check conversation size',
    detail:
      'The conversation may exceed a model or wallet limit. A smaller request can help isolate the cause.',
    checks: [
      'Confirm the error text',
      'Test a short new chat',
      'Check whether attachments affect it',
    ],
    reply:
      'This conversation may have reached a size limit. Try a new chat with just a short summary of what you need. Does that work without attachments? You can keep your original thread.',
  },
  wallet_locked: {
    title: 'Check the wallet lock',
    detail:
      'A locked wallet can interrupt a chat. Unlocking it should allow an approved site to reconnect.',
    checks: ['Check the wallet state', 'Unlock in AI Wallet', 'Verify the site reconnects'],
    reply:
      'Please open AI Wallet and unlock it there, then return to the page and try again. Never share a password or recovery phrase. If the message stays, what does the site show after unlocking?',
  },
}

export type Code = keyof typeof runbooks
export type Ticket = {
  id: number
  name: string
  subject: string
  message: string
  code: Code
  priority: 'High' | 'Normal' | 'Low'
  time: string
  done: boolean
  sample: boolean
  draft: string
  note: string
  checked: number[]
}
export const source = 'https://tensorpass.app/docs/protocol/wallet-provider#errors'

export function createCase(
  data: Pick<Ticket, 'id' | 'name' | 'subject' | 'message' | 'code' | 'time'>,
): Ticket {
  return {
    ...data,
    sample: false,
    done: false,
    priority: 'Normal',
    draft: '',
    note: '',
    checked: [],
  }
}

function sample(
  id: number,
  name: string,
  subject: string,
  message: string,
  code: Code,
  time: string,
  priority: Ticket['priority'] = 'Normal',
) {
  return { ...createCase({ id, name, subject, message, code, time }), sample: true, priority }
}

export const examples: Ticket[] = [
  sample(
    1042,
    'Maya Chen',
    'Getting a 429 on ChatGPT Plus',
    'Hi there,\n\nI’m on ChatGPT Plus and my account is connected to AI Wallet. I keep getting a 429 error when I try to send a message. It was working fine earlier today.\n\nHave I hit a limit, or is something wrong with my plan?',
    'site_busy',
    '10:42 AM',
    'High',
  ),
  sample(
    1041,
    'Omar Khalil',
    'Wallet keeps asking me to reload',
    'I left my browser open during an update. Now the page keeps telling me to reload. Will I lose my question?',
    'wallet_updated',
    '10:24 AM',
  ),
  sample(
    1040,
    'Leah Morgan',
    'Claude sign-in stopped working',
    'I connected Claude last week but today it says I’m signed out. Do I need to create a new account?',
    'account_signed_out',
    '9:58 AM',
    'High',
  ),
  sample(
    1039,
    'Daniel Park',
    'Response cuts off mid-sentence',
    'I asked the assistant to make a booking. The answer stopped just after it started. Is it safe to ask again?',
    'answer_interrupted',
    '9:32 AM',
  ),
  sample(
    1038,
    'Sara Wilson',
    'Can’t continue a long conversation',
    'My research thread stopped accepting new questions after I added some files. Can I keep the conversation?',
    'conversation_too_long',
    '8:51 AM',
    'Low',
  ),
  {
    ...sample(
      1037,
      'Noah Ellis',
      'Wallet locked during chat',
      'My wallet locked after I stepped away. How do I pick up the chat?',
      'wallet_locked',
      '8:16 AM',
    ),
    done: true,
    checked: [0, 1, 2],
    note: 'In this simulation, unlocking the wallet restored access.',
  },
]

export function template(ticket: Ticket) {
  return (
    'Hi ' +
    ticket.name.split(' ')[0] +
    ',\n\nThanks for getting in touch. ' +
    runbooks[ticket.code].reply
  )
}

export function filterCases(tickets: Ticket[], done: boolean, query: string) {
  const term = query.trim().toLowerCase()
  return tickets.filter(
    (t) =>
      t.done === done &&
      [t.name, t.subject, t.message, t.code, 'TD-' + t.id].some((value) =>
        value.toLowerCase().includes(term),
      ),
  )
}

export function restore(raw: string | null): Ticket[] {
  if (raw === null) return examples
  const rows: unknown = JSON.parse(raw)
  if (
    !Array.isArray(rows) ||
    !rows.length ||
    new Set(rows.map((t) => t.id)).size !== rows.length ||
    !rows.every(
      (t) =>
        Number.isSafeInteger(t.id) &&
        typeof t.done === 'boolean' &&
        typeof t.sample === 'boolean' &&
        [t.subject, t.name, t.message, t.draft, t.note, t.code, t.time].every(
          (v) => typeof v === 'string',
        ) &&
        Object.hasOwn(runbooks, t.code) &&
        ['High', 'Normal', 'Low'].includes(t.priority) &&
        Array.isArray(t.checked) &&
        t.checked.every((i: unknown) => [0, 1, 2].includes(Number(i)) && typeof i === 'number') &&
        new Set(t.checked).size === t.checked.length,
    )
  )
    throw Error('Unreadable case history')
  return rows
}
