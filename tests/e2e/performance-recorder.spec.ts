import { expect, test } from '@playwright/test'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { recorderHarness, startRecorderApp } from '../helpers/performance-recorder-harness'

// Route handlers do not see every browser redirect. A closed loopback proxy also
// blocks any request that escapes interception, including redirected requests.
test.use({
  launchOptions: { args: ['--proxy-server=http://127.0.0.1:9', '--disable-quic'] },
  serviceWorkers: 'block',
})

test('network guard blocks an unhandled external navigation at the loopback proxy', async ({
  page,
}) => {
  await expect(page.goto('https://recorder-network-guard.invalid/')).rejects.toThrow(
    'ERR_PROXY_CONNECTION_FAILED'
  )
})

test('redirect guard aborts a local 302 without exposing its Location to the browser', async ({
  page,
}) => {
  const server = createServer((_request, response) => {
    response.writeHead(302, { Location: 'https://recorder-redirect-guard.invalid/' })
    response.end()
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('missing redirect fixture port')
  const harness = await recorderHarness(page, `http://127.0.0.1:${address.port}`)
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  try {
    await expect(harness.navigate()).rejects.toThrow('ERR_BLOCKED_BY_CLIENT')
    expect(harness.requests.blocked).toEqual([
      'Error: recorder fixture rejected loopback redirect: 302',
    ])
    expect(requests).not.toContain('https://recorder-redirect-guard.invalid/')
  } finally {
    harness.releaseImage()
    server.close()
    await once(server, 'close')
  }
})

for (const idleSupported of [true, false]) {
  test(`recorder waits for load and ${idleSupported ? 'idle' : 'timer fallback'} while ordinary analytics remains deferred`, async ({
    page,
  }) => {
    await page.clock.install({ time: new Date(2026, 0, 1) })
    await page.clock.pauseAt(new Date(2026, 0, 1))
    const app = await startRecorderApp()
    const harness = await recorderHarness(page, app.url, idleSupported)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    try {
      await harness.navigate()
      await expect.poll(() => harness.requests.heldImage).toBe(true)
      await expect(page.locator('script[src="https://8.138.148.179/script.js"]')).toHaveAttribute(
        'defer',
        ''
      )
      await expect.poll(async () => (await harness.state()).analyticsRuns).toBe(1)
      await page.waitForTimeout(250)
      const beforeLoad = await harness.state()
      expect(beforeLoad.readyState).toBe('interactive')
      expect(beforeLoad.loadAt).toBe(0)
      expect(beforeLoad.idleTimeouts).toEqual([])
      expect(harness.requests.analytics).toBe(1)
      expect(harness.requests.recorder).toBe(0)
      await expect(page.locator('script[src="https://8.138.148.179/recorder.js"]')).toHaveCount(0)
      harness.releaseImage()
      await page.waitForLoadState('load')
      expect((await harness.state()).idleTimeouts).toEqual([])
      expect(harness.requests.recorder).toBe(0)
      await harness.interact()
      if (idleSupported) {
        await expect.poll(async () => (await harness.state()).idleTimeouts).toEqual([3500])
        expect(harness.requests.recorder).toBe(0)
        await harness.flushIdle()
      } else {
        await page.clock.runFor(199)
        expect(harness.requests.recorder).toBe(0)
        await page.clock.runFor(1)
      }
      await expect.poll(async () => (await harness.state()).recorderRuns).toBe(1)
      const loaded = await harness.state()
      expect(loaded.loadAt).toBeGreaterThan(0)
      expect(loaded.recorderAt).toBeGreaterThanOrEqual(loaded.loadAt)
      expect(loaded.analyticsRuns).toBe(1)
      expect(harness.requests.recorder).toBe(1)
      expect(harness.requests.blocked).toEqual([])
      expect(errors).toEqual([])
    } finally {
      harness.releaseImage()
      await app.close()
    }
  })
}

test('recorder schedules idle only after the eight-second interaction fallback', async ({
  page,
}) => {
  await page.clock.install({ time: new Date(2026, 0, 1) })
  await page.clock.pauseAt(new Date(2026, 0, 1))
  const app = await startRecorderApp()
  const harness = await recorderHarness(page, app.url)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  try {
    await harness.navigate()
    harness.releaseImage()
    await page.waitForLoadState('load')
    await page.clock.runFor(7999)
    expect((await harness.state()).idleTimeouts).toEqual([])
    expect(harness.requests.recorder).toBe(0)
    await page.clock.runFor(1)
    expect((await harness.state()).idleTimeouts).toEqual([3500])
    expect(harness.requests.recorder).toBe(0)
    await harness.flushIdle()
    await expect.poll(async () => (await harness.state()).recorderRuns).toBe(1)
    expect((await harness.state()).analyticsRuns).toBe(1)
    expect(harness.requests.recorder).toBe(1)
    expect(harness.requests.blocked).toEqual([])
    expect(errors).toEqual([])
  } finally {
    harness.releaseImage()
    await app.close()
  }
})
