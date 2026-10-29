import { expect, test } from '@playwright/test'

test('renders the no-JavaScript mosaic inside the first gallery viewport', async ({
  browser,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'No-JavaScript mosaic runs once in Chromium')
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  })
  const page = await context.newPage()

  await page.goto('/about')
  const gallery = page.locator('[data-about-gallery]')
  await gallery.scrollIntoViewIfNeeded()
  const fallback = page.locator('[data-gallery-noscript-grid]')
  const firstImage = fallback.locator('img').first()
  await expect(fallback.locator('figure')).toHaveCount(157)
  await expect(firstImage).toBeVisible()
  await firstImage.evaluate((image) => (image as HTMLImageElement).decode())

  const layout = await gallery.evaluate((element) => {
    const shell = element.querySelector<HTMLElement>('.about-gallery__shell')!
    const deferred = element.querySelector<HTMLElement>('[data-gallery-grid]')!
    const fallback = element.querySelector<HTMLElement>('[data-gallery-noscript-grid]')!
    const image = fallback.querySelector<HTMLImageElement>('img')!
    const imageBox = image.getBoundingClientRect()
    const point = document.elementFromPoint(
      imageBox.left + imageBox.width / 2,
      imageBox.top + imageBox.height / 2
    )
    return {
      galleryHeight: element.getBoundingClientRect().height,
      shellHeight: shell.getBoundingClientRect().height,
      viewportHeight: innerHeight,
      deferredDisplay: getComputedStyle(deferred).display,
      fallbackDisplay: getComputedStyle(fallback).display,
      imageIsPainted: point?.closest('[data-gallery-noscript-grid]') === fallback,
    }
  })

  expect(layout.deferredDisplay).toBe('none')
  expect(layout.fallbackDisplay).toBe('grid')
  expect(layout.galleryHeight).toBeLessThanOrEqual(layout.viewportHeight + 2)
  expect(layout.shellHeight).toBeLessThanOrEqual(layout.viewportHeight + 2)
  expect(layout.imageIsPainted).toBe(true)
  await context.close()
})
