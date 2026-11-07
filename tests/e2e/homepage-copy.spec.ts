import { expect, test } from '@playwright/test'

test.describe('homepage editable copy fallback rendering', () => {
  test('keeps Chinese SSR copy and non-empty action labels at the supplied viewport', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans')
    await expect(page.locator('#hero-heading')).toContainText('鞋服品牌')
    await expect(page.locator('.hero-actions a')).toHaveCount(2)
    await expect(page.locator('.hero-actions a').first()).toHaveText(/\S/)
    await expect(page.locator('.hero-actions a').first()).toHaveAttribute('href', '/contact')
    await expect(page.locator('.home-conversion-cta a')).toHaveText(/\S/)
    await expect(page.locator('.home-conversion-cta a')).toHaveAttribute('href', '/contact')
  })

  test('keeps English SSR copy and non-empty action labels at the supplied viewport', async ({
    page,
  }) => {
    await page.goto('/en')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('#hero-heading')).toContainText('From inbound inspection')
    await expect(page.locator('.hero-actions a')).toHaveCount(2)
    await expect(page.locator('.hero-actions a').first()).toHaveText(/\S/)
    await expect(page.locator('.hero-actions a').first()).toHaveAttribute('href', '/en/contact')
    await expect(page.locator('.home-conversion-cta a')).toHaveText(/\S/)
    await expect(page.locator('.home-conversion-cta a')).toHaveAttribute('href', '/en/contact')
  })
})
