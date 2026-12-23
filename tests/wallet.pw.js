/* eslint-disable @typescript-eslint/no-unused-expressions -- Playwright CLI expects a function expression. */
async (page) => {
  // Run only in a disposable Playwright CLI session on the local app.
  if (!['localhost', '127.0.0.1'].includes(await page.evaluate(() => location.hostname)))
    throw Error('Expected a local origin')
  const button = (name) => page.getByRole('button', { name, exact: true })
  await page.addInitScript(() => {
    window.aiwallet = {
      isAIWallet: true,
      onLink: () => () => {},
      async request(method, params) {
        if (method === 'status') return { connected: false }
        if (method === 'connect') return { connected: true, providerName: 'Test wallet' }
        if (method !== 'chat') throw Error('Unexpected wallet request')
        window.testMessages = params.messages
        return {
          message: { role: 'assistant', content: 'Fixture reply' },
          finishReason: 'stop',
          model: 'fixture',
        }
      },
    }
  })
  await page.reload()
  await button('Draft with AI').click()
  await button('Connect wallet').click()
  await button('Generate a draft').click()
  await button('Insert suggestion').click()
  if (
    !(await page
      .getByLabel('Reply draft')
      .inputValue()
      .then((value) => value.includes('Fixture reply')))
  )
    throw Error('Missing draft')
  if (!(await page.evaluate(() => JSON.stringify(window.testMessages).includes('site_busy'))))
    throw Error('Unexpected payload')
  return 'AI Connect connected to the test wallet and inserted the reviewed draft.'
}
