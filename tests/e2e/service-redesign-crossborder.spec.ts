import { expect, test } from '@playwright/test'

test('crossborder redesign keeps documents, domestic return handling, and source content readable', async ({
  page,
}, testInfo) => {
  const viewport =
    testInfo.project.name === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  await page.setViewportSize(viewport)
  const statisticRequests: string[] = []
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/conversion-events')
      statisticRequests.push(request.url())
  })
  await page.goto('/kuajing-yuncang')

  await expect(
    page.locator('[aria-labelledby="crossborder-editorial-heading"] article')
  ).toHaveCount(3)
  await expect(page.locator('.crossborder-page')).toHaveCount(1)
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /^跨境鞋服云仓：\s*国内仓储、质检与换标换包装$/,
    })
  ).toBeVisible()
  await expect(page.locator('.crossborder-hero .redesign-kicker')).toHaveCount(1)
  await expect(page.locator('.crossborder-hero .redesign-kicker')).toHaveText(
    '跨境出海鞋服仓配配套服务'
  )
  await expect(
    page.locator('.crossborder-hero__sub').filter({ hasText: /把出海前的\s*国内仓配准备好/ })
  ).toBeVisible()
  await expect(
    page.locator('.crossborder-documents .crossborder-documents__grid article')
  ).toHaveCount(3)
  await expect(page.getByText('模板确认', { exact: true })).toBeVisible()
  await expect(page.getByText('抽检标准', { exact: true })).toBeVisible()
  await expect(page.locator('[data-redesign-feature]')).toHaveCount(6)
  await expect(page.locator('.crossborder-faq details')).toHaveCount(5)
  await page.locator('.crossborder-faq details').first().locator('summary').press('Enter')
  await expect(page.locator('.crossborder-faq details').first()).toHaveAttribute('open', '')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    viewport.width
  )
  expect(statisticRequests).toEqual([])
})

test.describe('crossborder redesign without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('keeps its boundary, WMS return sequence, and FAQ readable', async ({ page }) => {
    await page.goto('/kuajing-yuncang')
    await expect(page.locator('.crossborder-boundary__track > article')).toHaveCount(3)
    await expect(page.getByText(/核对订单与 SKU 并录入 WMS/)).toBeVisible()
    await expect(page.locator('[data-redesign-faq]')).toHaveCount(5)
    const heroLink = page.locator(
      'a[href="/contact?from=%2Fkuajing-yuncang&entry=hero#contact-form"]'
    )
    await expect(heroLink).toHaveAttribute(
      'href',
      '/contact?from=%2Fkuajing-yuncang&entry=hero#contact-form'
    )
    await heroLink.click()
    await expect(page).toHaveURL(/\/contact\?from=%2Fkuajing-yuncang&entry=hero#contact-form$/)
    await expect(page.locator('select[name="service"]')).toHaveValue('跨境云仓')
  })
})
