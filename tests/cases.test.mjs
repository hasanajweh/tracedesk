import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isFailureCode } from '@tensorpass/aiconnect'
import { examples, createCase, filterCases, runbooks, restore, template } from '../lib/cases.ts'
import { draftMessages } from '../lib/assistant.ts'

test('every specific playbook uses a wallet code supported by the pinned SDK', () => {
  for (const code of Object.keys(runbooks))
    if (code !== 'unknown') assert.equal(isFailureCode(code), true, code)
})

test('a bare 429 never implies a specific plan or provider problem', () => {
  const t = createCase({
    id: 1043,
    subject: '429',
    message: '429 again',
    code: 'unknown',
    name: 'Sam',
    time: '12:00',
  })
  assert.match(template(t), /exact error text/)
  assert.throws(() => draftMessages(t), /sample/)
})
test('site_busy advice is distinct from a plan upgrade', () => {
  assert.match(template(examples[0]), /wait a minute/)
  assert.match(template(examples[0]), /doesn’t mean you need to upgrade/)
})
test('interrupted actions are checked before repeating them', () => {
  assert.match(template(examples[3]), /before retrying/)
})
test('filter handles searches by code, ID or name within queue', () => {
  assert.deepEqual(filterCases(examples, false, ' SITE_BUSY '), [examples[0]])
  assert.deepEqual(filterCases(examples, false, 'TD-1037'), [])
  assert.deepEqual(filterCases(examples, true, 'noah'), [examples[5]])
})
test('unreadable state is rejected instead of being silently overwritten', () => {
  for (const value of [
    '{',
    '[]',
    '[null]',
    JSON.stringify([examples[0], examples[0]]),
    JSON.stringify([{ ...examples[0], code: 'toString' }]),
  ])
    assert.throws(() => restore(value))
  assert.deepEqual(restore(JSON.stringify(examples)), examples)
  assert.deepEqual(restore(null), examples)
})
test('AI request excludes names, drafts and internal notes', () => {
  const payload = JSON.stringify(
    draftMessages({ ...examples[0], note: 'LOCAL_NOTE', draft: 'LOCAL_DRAFT' }),
  )
  assert.doesNotMatch(payload, /LOCAL_|Maya Chen/)
  assert.match(payload, /site_busy/)
})
