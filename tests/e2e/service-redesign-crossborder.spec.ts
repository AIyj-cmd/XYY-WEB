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
  await expect(page.getByRole('heading', { level: 1, name: '跨境鞋服云仓' })).toBeVisible()
  await expect(page.locator('.crossborder-hero .apparel-panorama__statement')).toHaveText(
    '国内仓储 · 项目质检 · 换标换包装'
  )
  await expect(page.locator('.crossborder-hero video source')).toHaveAttribute(
    'src',
    /kuajing-yuncang\.mp4$/
  )
  await expect(page.locator('.crossborder-case h2')).toHaveText('Urbanic')
  await expect(
    page.locator('.crossborder-documents .crossborder-documents__grid article')
  ).toHaveCount(3)
  await expect(page.getByText('模板确认', { exact: true })).toBeVisible()
  await expect(page.getByText('抽检标准', { exact: true })).toBeVisible()
  await expect(page.locator('[data-redesign-feature]')).toHaveCount(6)
  await expect(page.locator('.footwear-faq details')).toHaveCount(5)
  await page.locator('.footwear-faq details').first().locator('summary').press('Enter')
  await expect(page.locator('.footwear-faq details').first()).toHaveAttribute('open', '')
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
    await expect(page.locator('.crossborder-hero video')).toHaveAttribute('controls', '')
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

for (const path of ['/kuajing-yuncang', '/en/cross-border-fulfillment']) {
  test(`crossborder chapters animate independently and support reduced motion at ${path}`, async ({
    page,
  }) => {
    await page.goto(path)
    const scenes = [
      ['handover', 'img', 'crossborder-conveyor'],
      ['documents', 'article', 'crossborder-sheet'],
      ['returns', 'img', 'crossborder-return-open'],
      ['case', 'strong', 'crossborder-case-extend'],
      ['preparation', 'img', 'crossborder-warehouse-pullback'],
    ]
    for (const [scene, selector, animation] of scenes) {
      const item = page.locator(`[data-crossborder-scene="${scene}"] ${selector}`).first()
      await item.scrollIntoViewIfNeeded()
      await expect(item).toHaveCSS('animation-name', animation)
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('[data-crossborder-playing]')).toHaveCount(0)
    await expect(page.locator('.crossborder-hero .apparel-panorama__film')).toHaveCSS(
      'animation-name',
      'none'
    )
    await expect(page.locator('.crossborder-hero video')).toHaveJSProperty('paused', true)
  })
}

test.describe('English crossborder page without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('renders the shared design, English content and existing consult entry', async ({
    page,
  }) => {
    await page.goto('/en/cross-border-fulfillment')
    const main = page.locator('main')
    await expect(main.locator('h1')).toHaveText('China-Based Apparel Fulfillment & Export Prep')
    await expect(main).not.toContainText(/\p{Script=Han}/u)
    await expect(main.locator('[data-crossborder-scene]')).toHaveCount(5)
    await expect(main.locator('[data-redesign-feature]')).toHaveCount(6)
    await expect(main.locator('.crossborder-hero video')).toHaveAttribute('controls', '')
    await expect(main.locator('.crossborder-hero video')).toHaveAccessibleName(
      'Apparel packing at a XINYIYUAN warehouse workstation'
    )
    await expect(
      main.getByRole('link', { name: 'Explore China returns inspection' })
    ).toHaveAttribute('href', '/en/returns-inspection')
    await expect(main.locator('.crossborder-contact .conversion-cta__action')).toHaveAttribute(
      'href',
      '/en/contact?from=%2Fen%2Fcross-border-fulfillment&entry=bottom#contact-form'
    )
    const faq = main.locator('.footwear-faq details')
    await expect(faq).toHaveCount(5)
    await faq.first().locator('summary').press('Enter')
    await expect(faq.first()).toHaveAttribute('open', '')
  })
})
