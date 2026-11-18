import { expect, test } from '@playwright/test'

test.use({ deviceScaleFactor: 1, serviceWorkers: 'block' })

test.beforeEach(async ({ context, baseURL }) => {
  await context.route('**/*', (route) => {
    const request = route.request()
    if (new URL(request.url()).origin !== baseURL || !['GET', 'HEAD'].includes(request.method()))
      return route.abort('blockedbyclient')
    return route.continue()
  })
  await context.routeWebSocket('**/*', (socket) => socket.close())
})

test('keeps homepage transfer and about HTML, initial DOM and fonts within budgets', async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000)
  const mobile = testInfo.project.name === 'mobile'
  await page.setViewportSize({ width: mobile ? 390 : 1440, height: mobile ? 844 : 900 })
  for (const path of ['/', '/about', '/en/about']) {
    const response = await page.goto(path, { waitUntil: 'load' })
    expect(response?.status()).toBe(200)
    const html = await response!.text()
    const resources = await page.evaluate(() => {
      const entries = [
        ...performance.getEntriesByType('navigation'),
        ...performance.getEntriesByType('resource'),
      ] as PerformanceResourceTiming[]
      return {
        fonts: entries
          .filter((entry) => /\.woff2?(?:\?|$)/.test(entry.name))
          .reduce((sum, entry) => sum + entry.encodedBodySize, 0),
        transfer: entries.reduce((sum, entry) => sum + entry.transferSize, 0),
        overflow: document.documentElement.scrollWidth - innerWidth,
      }
    })
    expect(resources.fonts).toBeLessThanOrEqual(mobile ? 0 : 150_000)
    if (!mobile) {
      for (const link of await page.locator('[data-deferred-desktop-font]').all()) {
        await expect(link).toHaveAttribute('media', 'all')
      }
    }
    const settledFontBytes = await page.evaluate(async () => {
      await document.fonts.ready
      return (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
        .filter((entry) => /\.woff2?(?:\?|$)/.test(entry.name))
        .reduce((sum, entry) => sum + entry.encodedBodySize, 0)
    })
    expect(settledFontBytes).toBeLessThanOrEqual(mobile ? 0 : 150_000)
    expect(resources.overflow).toBeLessThanOrEqual(0)
    if (path === '/') {
      expect(resources.transfer).toBeLessThanOrEqual(1_000_000)
      await expect(page.locator('img[fetchpriority="high"]')).not.toHaveCount(0)
    } else {
      expect(Buffer.byteLength(html)).toBeLessThanOrEqual(150_000)
      expect(await page.locator('[data-gallery-grid] img').count()).toBeLessThanOrEqual(24)
      await expect(
        page.locator(':is(#about-history, [data-record-track]) img:not([loading="lazy"])')
      ).toHaveCount(0)
      const photos = page.locator(
        '.company-lead__photo img, .company-work figure img, .company-network__photo'
      )
      await expect(photos).toHaveCount(4)
      for (const photo of await photos.all()) {
        await expect(photo).toHaveAttribute('loading', 'lazy')
        await expect(photo).toHaveAttribute('width', /[1-9][0-9]*/)
        await expect(photo).toHaveAttribute('height', /[1-9][0-9]*/)
        await photo.scrollIntoViewIfNeeded()
        await expect
          .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
          .toBeGreaterThan(0)
      }
      const gallery = page.locator('[data-about-gallery]')
      await gallery.scrollIntoViewIfNeeded()
      await expect(gallery).toHaveAttribute('data-gallery-loaded', 'true')
      await expect(gallery.locator('[data-gallery-grid] img')).toHaveCount(157)
    }
  }
})

test('requests no hero video before load and only starts automatic playback after idle', async ({
  page,
}) => {
  let releasePoster!: () => void
  const posterGate = new Promise<void>((resolve) => (releasePoster = resolve))
  await page.route('**/introduce-poster.webp', async (route) => {
    await posterGate
    await route.continue()
  })
  await page.addInitScript(() => {
    const callbacks: IdleRequestCallback[] = []
    Object.assign(window, { __videoIdleCallbacks: callbacks })
    window.requestIdleCallback = (callback) => callbacks.push(callback)
    window.cancelIdleCallback = () => {}
  })
  const videoRequests: string[] = []
  page.on('request', (request) => {
    if (/introduce-(?:desktop|540p)\.mp4/.test(request.url())) videoRequests.push(request.url())
  })
  try {
    await page.goto('/about', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('#about-company h1')).toBeVisible()
    expect(await page.evaluate(() => document.readyState)).not.toBe('complete')
    await expect(page.locator('#hero-bg-video')).toHaveAttribute('preload', 'none')
    await expect(page.locator('#hero-bg-video source[src]')).toHaveCount(0)
    expect(videoRequests).toEqual([])
    releasePoster()
    await page.waitForLoadState('load')
    await expect(page.locator('#hero-bg-video source[src]')).toHaveCount(0)
    expect(videoRequests).toEqual([])
    await page.evaluate(() => {
      const callbacks = (window as unknown as { __videoIdleCallbacks: IdleRequestCallback[] })
        .__videoIdleCallbacks
      for (const callback of callbacks.splice(0))
        callback({ didTimeout: false, timeRemaining: () => 50 })
    })
    await expect
      .poll(() =>
        page.locator('#hero-bg-video').evaluate((video: HTMLVideoElement) => video.paused)
      )
      .toBe(false)
    await expect.poll(() => videoRequests.length).toBeGreaterThan(0)
  } finally {
    releasePoster()
  }
})

test('manual play works while idle is pending and preserves mute and captions', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.requestIdleCallback = () => 1
    window.cancelIdleCallback = () => {}
  })
  await page.goto('/en/about', { waitUntil: 'load' })
  const video = page.locator('#hero-bg-video')
  await expect(video.locator('source[src]')).toHaveCount(0)
  await page.locator('#hero-video-btn').click()
  await expect.poll(() => video.evaluate((item: HTMLVideoElement) => item.paused)).toBe(false)
  await page.locator('#hero-mute-btn').click()
  await expect.poll(() => video.evaluate((item: HTMLVideoElement) => item.muted)).toBe(false)
  await page.locator('#hero-mute-btn').click()
  await expect.poll(() => video.evaluate((item: HTMLVideoElement) => item.muted)).toBe(true)
  await video.evaluate((item: HTMLVideoElement) => {
    item.currentTime = 3
    item.dispatchEvent(new Event('timeupdate'))
  })
  await expect(page.locator('#hero-caption')).not.toHaveClass(/opacity-0/)
  await expect(page.locator('#hero-caption')).not.toHaveText('')
  await page.locator('#hero-video-btn').click()
  await expect.poll(() => video.evaluate((item: HTMLVideoElement) => item.paused)).toBe(true)
})
