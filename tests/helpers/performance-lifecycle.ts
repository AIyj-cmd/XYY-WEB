import { expect, type Page } from '@playwright/test'

declare global {
  interface Window {
    __lifecycleIdle: Map<number, IdleRequestCallback>
  }
}

export async function holdVideoIdle(page: Page) {
  await page.addInitScript(() => {
    let sequence = 0
    window.__lifecycleIdle = new Map()
    window.requestIdleCallback = (callback) => {
      window.__lifecycleIdle.set(++sequence, callback)
      return sequence
    }
    window.cancelIdleCallback = (handle) => {
      window.__lifecycleIdle.delete(handle)
    }
  })
}

export async function flushVideoIdle(page: Page) {
  await page.evaluate(() => {
    const callbacks = [...window.__lifecycleIdle.values()]
    window.__lifecycleIdle.clear()
    for (const callback of callbacks) callback({ didTimeout: false, timeRemaining: () => 50 })
  })
}

export async function lifecycleEvent(
  page: Page,
  event: 'pagehide' | 'pageshow' | 'astro:before-swap',
  persisted = false
) {
  await page.evaluate(
    ({ event, persisted }) => {
      if (event === 'astro:before-swap') document.dispatchEvent(new Event(event))
      else window.dispatchEvent(new PageTransitionEvent(event, { persisted }))
    },
    { event, persisted }
  )
}

export async function expectPlaying(page: Page, playing: boolean) {
  await expect
    .poll(() => page.locator('#hero-bg-video').evaluate((video: HTMLVideoElement) => !video.paused))
    .toBe(playing)
}

export async function expectVideoControls(page: Page) {
  const video = page.locator('#hero-bg-video')
  await page.locator('#hero-video-btn').click()
  await expectPlaying(page, true)
  const muted = await video.evaluate((item: HTMLVideoElement) => item.muted)
  await page.locator('#hero-mute-btn').click()
  await expect.poll(() => video.evaluate((item: HTMLVideoElement) => item.muted)).toBe(!muted)
  await video.evaluate((item: HTMLVideoElement) => {
    item.currentTime = 3
    item.dispatchEvent(new Event('timeupdate'))
  })
  await expect(page.locator('#hero-caption')).not.toHaveClass(/opacity-0/)
  await expect(page.locator('#hero-caption')).not.toHaveText('')
  await page.locator('#hero-video-btn').click()
  await expectPlaying(page, false)
}
