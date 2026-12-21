import { expect, test } from '@playwright/test'

const ROUTES = [
  '/',
  '/en',
  '/about',
  '/en/about',
  '/xiefu-yuncang',
  '/tools/loss-calculator',
  '/contact',
]

test.describe('Safari and WeChat WebKit compatibility', () => {
  test('renders key routes without console errors or horizontal overflow', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))

    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: 'domcontentloaded' })
      await expect(page.locator('main h1')).toHaveCount(1)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
      expect(overflow, `${route} horizontal overflow`).toBeLessThanOrEqual(1)
    }

    expect(errors).toEqual([])
  })

  test('keeps inline playback attributes on video elements and decodes responsive About images', async ({
    page,
  }) => {
    await page.goto('/about', { waitUntil: 'domcontentloaded' })
    const video = page.locator('#hero-bg-video')
    await expect(video).toHaveAttribute('playsinline', '')
    await expect(video).toHaveAttribute('webkit-playsinline', '')
    await expect(video).toHaveAttribute('x5-playsinline', '')
    await expect(video).toHaveAttribute('x5-video-player-type', 'h5')

    const firstHistory = page.locator('.company-history__image').first()
    await firstHistory.scrollIntoViewIfNeeded()
    await expect(firstHistory).toHaveAttribute('srcset', /about-history-/)
    await expect
      .poll(() => firstHistory.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)

    const firstHonor = page.locator('.company-record-image--certificate').first()
    await firstHonor.scrollIntoViewIfNeeded()
    await expect(firstHonor).toHaveAttribute('srcset', /about-honor-/)
    await expect
      .poll(() => firstHonor.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)
  })

  test('keeps footer WeChat QR popover and calculator proposal dialog interactive in WebKit', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    const wechatButton = page.locator(
      'footer button.footer-social-link[popovertarget="wechat-qr-popover"]'
    )
    await wechatButton.scrollIntoViewIfNeeded()
    await wechatButton.click()
    const popover = page.locator('#wechat-qr-popover')
    await expect(popover).toBeVisible()
    await page.locator('#wechat-qr-popover .wechat-qr-popover__close').click()
    await expect(popover).toBeHidden()

    await page.goto('/tools/loss-calculator', { waitUntil: 'domcontentloaded' })
    const leadTrigger = page.locator('[data-open-calculator-lead]')
    await expect(leadTrigger).toBeEnabled()
    await leadTrigger.click()
    const dialog = page.locator('#calculator-lead-dialog')
    await expect(dialog).toBeVisible()
    await dialog.locator('[data-lead-close]').click()
    await expect(dialog).toBeHidden()
  })

  test('keeps About gallery lightbox working even when Popover API is unavailable', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(HTMLElement.prototype, 'popover', {
        value: undefined,
        configurable: true,
      })
      delete (HTMLElement.prototype as { popover?: unknown }).popover
    })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))

    await page.goto('/about#about-gallery', { waitUntil: 'domcontentloaded' })
    const firstThumb = page.locator('[data-gallery-thumbnail]').first()
    await firstThumb.scrollIntoViewIfNeeded()
    await expect(firstThumb).toBeVisible()
    await firstThumb.click()
    const dialog = page.locator('[data-gallery-dialog]')
    await expect(dialog).toBeVisible()
    await dialog.locator('[data-gallery-close]').click()
    await expect(dialog).toBeHidden()
    expect(errors).toEqual([])
  })
})
