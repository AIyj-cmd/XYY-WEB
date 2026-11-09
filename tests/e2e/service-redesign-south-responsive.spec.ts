import { expect, test } from '@playwright/test'

test('English warehouse heading remains readable through its desktop-to-tablet boundary', async ({
  page,
}) => {
  for (const width of [1440, 1024, 768]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/en/south-china-fulfillment')
    const heading = page.locator('#south-warehouses-heading')
    const bounds = await heading.evaluate((element) => {
      const box = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      return {
        left: box.left,
        right: box.right,
        scrollWidth: element.scrollWidth,
        width: box.width,
        lineHeight: style.lineHeight,
      }
    })
    expect(bounds.left).toBeGreaterThanOrEqual(0)
    expect(bounds.right).toBeLessThanOrEqual(width)
    expect(bounds.scrollWidth).toBeLessThanOrEqual(bounds.width + 0.5)
    expect(Number.parseFloat(bounds.lineHeight)).toBeGreaterThan(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width
    )
  }
})
