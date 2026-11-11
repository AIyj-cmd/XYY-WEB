import { expect, test } from '@playwright/test'

test('waits for both font weights before activating desktop fonts', async ({
  page,
  baseURL,
}, testInfo) => {
  const mobile = testInfo.project.name === 'mobile'
  await page.setViewportSize({ width: mobile ? 390 : 1440, height: mobile ? 844 : 900 })
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === baseURL
      ? route.continue()
      : route.abort('blockedbyclient')
  )
  let releaseBold!: () => void
  const boldGate = new Promise<void>((resolve) => (releaseBold = resolve))
  await page.route('**/fonts/puhuiti-900/result.css', async (route) => {
    await boldGate
    await route.continue()
  })
  try {
    await page.goto('/about', { waitUntil: 'domcontentloaded' })
    const regular = page.locator('[data-deferred-desktop-font][href*="400"]')
    await expect.poll(() => regular.evaluate((link: HTMLLinkElement) => !!link.sheet)).toBe(true)
    await expect(regular).toHaveAttribute('media', 'print')
    releaseBold()
    await page.waitForLoadState('load')
    for (const link of await page.locator('[data-deferred-desktop-font]').all()) {
      await expect(link).toHaveAttribute('media', mobile ? 'print' : 'all')
    }
    const bytes = await page.evaluate(async () => {
      await document.fonts.ready
      return (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
        .filter((entry) => /\.woff2?(?:\?|$)/.test(entry.name))
        .reduce((sum, entry) => sum + entry.encodedBodySize, 0)
    })
    expect(bytes).toBeLessThanOrEqual(mobile ? 0 : 150_000)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  } finally {
    releaseBold()
  }
})
