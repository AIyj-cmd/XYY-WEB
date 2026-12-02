import { expect, test } from '@playwright/test'
import { recorderHarness, startRecorderApp } from '../helpers/performance-recorder-harness'
import {
  expectPlaying,
  expectVideoControls,
  flushVideoIdle,
  holdVideoIdle,
  lifecycleEvent,
} from '../helpers/performance-lifecycle'

test.use({
  launchOptions: { args: ['--proxy-server=http://127.0.0.1:9', '--disable-quic'] },
  serviceWorkers: 'block',
})

test('compiled video controls survive explicit persisted cycles and preserve manual pause', async ({
  page,
}) => {
  await page.goto('/about', { waitUntil: 'load' })
  await expectPlaying(page, true)
  await page.locator('#hero-video-btn').click()
  await expectPlaying(page, false)
  for (let cycle = 0; cycle < 2; cycle++) {
    await lifecycleEvent(page, 'pagehide', true)
    await lifecycleEvent(page, 'pageshow', true)
    await page.waitForTimeout(100)
    await expectPlaying(page, false)
    await expectVideoControls(page)
  }
})

test('pending compiled video resumes only in idle after explicit persisted restoration', async ({
  page,
}) => {
  await holdVideoIdle(page)
  await page.goto('/en/about', { waitUntil: 'load' })
  await expect(page.locator('#hero-bg-video source[src]')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => window.__lifecycleIdle.size)).toBe(1)
  await lifecycleEvent(page, 'pagehide', true)
  expect(await page.evaluate(() => window.__lifecycleIdle.size)).toBe(0)
  await flushVideoIdle(page)
  await expect(page.locator('#hero-bg-video source[src]')).toHaveCount(0)
  await lifecycleEvent(page, 'pageshow', true)
  await lifecycleEvent(page, 'pageshow', true)
  expect(await page.evaluate(() => window.__lifecycleIdle.size)).toBe(1)
  await expect(page.locator('#hero-bg-video source[src]')).toHaveCount(0)
  await flushVideoIdle(page)
  await expectPlaying(page, true)
})

for (const event of ['pagehide', 'astro:before-swap'] as const) {
  test(`compiled video permanently cleans pending work and controls on ${event}`, async ({
    page,
  }) => {
    await holdVideoIdle(page)
    await page.goto('/about', { waitUntil: 'load' })
    await lifecycleEvent(page, event)
    await lifecycleEvent(page, 'pageshow', true)
    expect(await page.evaluate(() => window.__lifecycleIdle.size)).toBe(0)
    await flushVideoIdle(page)
    await page.locator('#hero-video-btn').click()
    await expect(page.locator('#hero-bg-video source[src]')).toHaveCount(0)
    await expectPlaying(page, false)
  })
}

for (const beforeLoad of [true, false]) {
  test(`compiled recorder restores pending ${beforeLoad ? 'load' : 'idle'} work exactly once`, async ({
    page,
  }) => {
    const app = await startRecorderApp()
    const harness = await recorderHarness(page, app.url)
    try {
      await harness.navigate()
      await expect.poll(async () => (await harness.state()).analyticsRuns).toBe(1)
      expect(harness.requests.recorder).toBe(0)
      if (!beforeLoad) {
        harness.releaseImage()
        await page.waitForLoadState('load')
        expect((await harness.state()).idleTimeouts).toEqual([])
        await harness.interact()
        await expect.poll(async () => (await harness.state()).idleTimeouts).toEqual([3500])
      }
      await lifecycleEvent(page, 'pagehide', true)
      await harness.flushIdle()
      expect(harness.requests.recorder).toBe(0)
      harness.releaseImage()
      await page.waitForLoadState('load')
      await lifecycleEvent(page, 'pageshow', true)
      await lifecycleEvent(page, 'pageshow', true)
      expect((await harness.state()).idleTimeouts).toEqual([])
      expect(harness.requests.recorder).toBe(0)
      await harness.interact()
      await expect.poll(async () => (await harness.state()).idleTimeouts).toEqual([3500])
      expect(harness.requests.recorder).toBe(0)
      await harness.flushIdle()
      await expect.poll(async () => (await harness.state()).recorderRuns).toBe(1)
      await lifecycleEvent(page, 'pagehide', true)
      await lifecycleEvent(page, 'pageshow', true)
      await harness.flushIdle()
      expect(harness.requests.recorder).toBe(1)
      expect((await harness.state()).analyticsRuns).toBe(1)
      expect(harness.requests.blocked).toEqual([])
    } finally {
      harness.releaseImage()
      await app.close()
    }
  })
}

for (const event of ['pagehide', 'astro:before-swap'] as const) {
  test(`compiled recorder permanently cleans pending work on ${event}`, async ({ page }) => {
    await page.clock.install({ time: new Date(2026, 0, 1) })
    await page.clock.pauseAt(new Date(2026, 0, 1))
    const app = await startRecorderApp()
    const harness = await recorderHarness(page, app.url)
    try {
      await harness.navigate()
      harness.releaseImage()
      await page.waitForLoadState('load')
      await harness.interact()
      expect((await harness.state()).idleTimeouts).toEqual([3500])
      await lifecycleEvent(page, event)
      expect((await harness.state()).idleTimeouts).toEqual([])
      await harness.flushIdle()
      await lifecycleEvent(page, 'pageshow', true)
      await harness.interact()
      await page.clock.runFor(8001)
      await harness.flushIdle()
      expect((await harness.state()).idleTimeouts).toEqual([])
      expect(harness.requests.recorder).toBe(0)
      expect(harness.requests.blocked).toEqual([])
    } finally {
      harness.releaseImage()
      await app.close()
    }
  })
}
