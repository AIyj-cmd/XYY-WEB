import { expect, test } from '@playwright/test'

test('return inspection redesign keeps its records, routing, and source content readable', async ({
  page,
}, testInfo) => {
  const viewport =
    testInfo.project.name === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  await page.setViewportSize(viewport)
  await page.goto('/tuihuo-zhijian')

  await expect(page.locator('.returns-page')).toHaveCount(1)
  await expect(page.locator('h1')).toHaveText('服装退货质检与二次上架服务')
  await expect(page.getByText('退回来的商品，下一步有依据', { exact: true })).toBeVisible()
  const h1Bounds = await page.locator('h1').evaluate((heading) => {
    const textNodes: Text[] = []
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode as Text
      if (node.textContent?.trim()) textNodes.push(node)
    }
    return textNodes.flatMap((node) => {
      const range = document.createRange()
      range.selectNodeContents(node)
      return Array.from(range.getClientRects()).map(({ left, right, top, bottom }) => ({
        left,
        right,
        top,
        bottom,
      }))
    })
  })
  expect(h1Bounds, `${viewport.width}px H1 should have visible text`).not.toEqual([])
  for (const rect of h1Bounds) {
    expect(rect.left, `${viewport.width}px H1 left bound`).toBeGreaterThanOrEqual(-0.5)
    expect(rect.right, `${viewport.width}px H1 right bound`).toBeLessThanOrEqual(
      viewport.width + 0.5
    )
  }
  const video = page.locator('.returns-hero__media')
  await expect(video).toHaveAttribute('autoplay', '')
  await expect(video).toHaveAttribute('muted', '')
  await expect(video).toHaveAttribute('playsinline', '')
  await expect(video).not.toHaveAttribute('controls')
  await expect(page.getByLabel('质检记录字段示意').locator('article')).toHaveCount(5)
  await expect(page.locator('.returns-grades__table [role="listitem"]')).toHaveCount(4)
  await expect(page.locator('[data-redesign-feature]')).toHaveCount(6)
  await expect(page.getByRole('link', { name: '查看合作案例' })).toHaveAttribute('href', '/cases')
  await expect(page.getByRole('link', { name: '查看全部仓配服务' })).toHaveAttribute(
    'href',
    '/product'
  )
  const repairLink = page.getByRole('link', { name: /流转修复车间/ })
  if (testInfo.project.name === 'mobile') await repairLink.tap()
  else await repairLink.click()
  await expect(page).toHaveURL(/\/houzheng-xiufu$/)

  await page.goto('/tuihuo-zhijian')
  await expect(page.locator('[data-redesign-faq]')).toHaveCount(5)
  await page.locator('.returns-faq details').first().locator('summary').click()
  await expect(page.locator('.returns-faq details').first()).toHaveAttribute('open', '')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    viewport.width
  )
})

test.describe('return inspection without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('keeps grades, all feature descriptions, and FAQ readable', async ({ page }) => {
    await page.goto('/tuihuo-zhijian')
    await expect(page.locator('.returns-grades__table [role="listitem"]')).toHaveCount(4)
    await expect(page.locator('.returns-checks strong')).toHaveCount(3)
    await expect(page.locator('.returns-evidence dl > div')).toHaveCount(4)
    await expect(page.locator('[data-redesign-faq]')).toHaveCount(5)
  })
})

test('English return statistics keep values and labels readable without overlap', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/en/returns-inspection')

  const rows = page.locator('.returns-evidence dl > div')
  await expect(rows).toHaveCount(4)
  const layout = await rows.evaluateAll((items) =>
    items.map((item) => {
      const [value, label] = Array.from(item.children)
      const valueBox = value.getBoundingClientRect()
      const labelBox = label.getBoundingClientRect()
      return { valueBottom: valueBox.bottom, labelTop: labelBox.top, labelWidth: labelBox.width }
    })
  )
  for (const { valueBottom, labelTop, labelWidth } of layout) {
    expect(labelTop).toBeGreaterThanOrEqual(valueBottom)
    expect(labelWidth).toBeGreaterThan(180)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440)
})
