import { expect, test } from '@playwright/test'

test.describe('homepage editable copy fallback rendering', () => {
  test('keeps Chinese SSR copy and non-empty action labels at the supplied viewport', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans')
    await expect(page.locator('#hero-heading')).toContainText('服装云仓与电商代发')
    await expect(page.locator('.hero-actions a')).toHaveCount(2)
    await expect(page.locator('.hero-actions a').first()).toHaveText(/\S/)
    await expect(page.locator('.hero-actions a').first()).toHaveAttribute('href', '/contact')
    await expect(page.locator('.home-conversion-cta .conversion-cta__action')).toHaveAttribute(
      'href',
      '/contact'
    )
    const calculator = page.locator('.hero-actions').getByRole('link', { name: /仓配损耗测算/ })
    await expect(calculator).toHaveAttribute('href', '/tools/loss-calculator')
    await calculator.click()
    await expect(page.getByRole('heading', { name: '鞋服仓配损耗测算' })).toBeVisible()
  })

  test('keeps English SSR copy and non-empty action labels at the supplied viewport', async ({
    page,
  }) => {
    await page.goto('/en')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('#hero-heading')).toContainText('Apparel Cloud Warehousing')
    await expect(page.locator('.hero-actions a')).toHaveCount(2)
    await expect(page.locator('.hero-actions a').first()).toHaveText(/\S/)
    await expect(page.locator('.hero-actions a').first()).toHaveAttribute('href', '/en/contact')
    await expect(page.locator('.home-conversion-cta .conversion-cta__action')).toHaveAttribute(
      'href',
      '/en/contact'
    )
    const calculator = page
      .locator('.hero-actions')
      .getByRole('link', { name: /Estimate warehouse losses/ })
    await expect(calculator).toHaveAttribute('href', '/en/tools/loss-calculator')
    await calculator.click()
    await expect(
      page.getByRole('heading', { name: 'Warehouse loss calculator', exact: true })
    ).toBeVisible()
  })
})
