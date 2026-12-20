import { expect, test } from '@playwright/test'
test('refactored about, cases, publications and Yundao modules preserve their contracts', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Desktop interaction contract runs once')
  await page.goto('/about')
  const navigationSurface = page.locator('.site-header__glass')
  await expect(navigationSurface).toBeVisible()
  await expect(navigationSurface).toHaveCSS('background-color', 'rgb(255, 253, 249)')
  await expect(navigationSurface).toHaveCSS('backdrop-filter', 'none')
  await expect(navigationSurface).toHaveCSS('border-radius', '999px')
  const productNavigation = page.getByRole('navigation', { name: '主导航' }).getByRole('link', {
    name: '仓配服务',
    exact: true,
  })
  await expect(productNavigation).toHaveAttribute('href', '/product')
  await expect(productNavigation).not.toHaveAttribute('aria-haspopup')
  await expect(page.locator('.site-header__popover')).toHaveCount(0)
  const heroHeight = await page
    .locator('#about-hero')
    .evaluate((element) => Math.round(element.getBoundingClientRect().height))
  expect(heroHeight).toBeGreaterThanOrEqual(718)
  await expect(page.locator('body > footer.site-footer')).toHaveCount(1)
  const intro = page.locator('#about-company')
  await expect(intro.getByRole('heading', { level: 1 })).toHaveText(/专为鞋服\s*而做的仓配/)
  await expect(intro.locator('.company-intro__overview')).toBeVisible()
  await expect(page.locator('#about-explorer-dialog')).toHaveCount(0)
  await expect(page.locator('main > .company-page ~ #about-gallery')).toHaveCount(1)
  await expect(
    page.locator('footer.site-footer').getByRole('link', {
      name: '关于我们',
      exact: true,
    })
  ).toHaveAttribute('href', '/about')
  await expect(page.locator('.about-stage__media')).toHaveCSS('object-position', '50% 0%')

  const history = page.locator('#about-history')
  const milestones = history.getByRole('listitem')
  await expect(milestones.first()).toContainText('2011')
  await expect(milestones.last()).toContainText('管理升级')
  await expect(history.locator('details')).toHaveCount(0)
  const warehouse = page.locator('#about-warehouse')
  await expect(warehouse.getByRole('heading', { name: /华南\s*珠三角区域/ })).toBeVisible()
  await expect(warehouse.getByRole('heading', { name: /华东\s*长三角区域/ })).toBeVisible()
  await expect(warehouse.locator('details')).toHaveCount(0)
  await expect(page.locator('.company-page > :last-child')).toHaveClass(/company-records/)
  await page.evaluate(() => window.scrollTo({ top: innerHeight, behavior: 'instant' }))
  await expect(navigationSurface).toHaveCSS('background-color', 'rgb(255, 253, 249)')
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(navigationSurface).toHaveCSS('background-color', 'rgb(255, 253, 249)')
  await page.goto('/cases')
  const standardFooter = page.locator('body > footer')
  await expect(standardFooter).toBeVisible()
  await expect(standardFooter).toHaveCSS('background-color', 'rgb(248, 250, 252)')
  await expect(page.getByRole('heading', { name: '服装云仓与仓配合作案例' })).toBeVisible()
  await expect(page.getByRole('link', { name: /浏览合作案例/ })).toHaveAttribute(
    'href',
    '#cases-grid'
  )
  await expect(page.locator('#cases-grid')).toHaveCount(1)
  await expect(page.locator('#cases-grid .case-card')).toHaveCount(6)
  await expect(page.getByRole('heading', { name: /UR（Urban Revivo）/ }).first()).toBeVisible()
  await expect(
    page.locator('.cases-logo-wall__inner > .cases-logo-wall__grid .cases-logo-wall__item')
  ).toHaveCount(12)
  await expect(page.locator('.cases-logo-wall__more .cases-logo-wall__item')).toHaveCount(66)
  await expect(page.locator('.cases-logo-wall__more')).not.toHaveAttribute('open', '')
  await expect(page.getByRole('heading', { name: '为什么品牌选择新亦源' })).toBeVisible()
  await page.goto('/supply-chain-whitepapers/')
  await expect(page.getByRole('heading', { level: 1, name: '供应链白皮书' })).toBeVisible()
  await expect(page).toHaveTitle(/供应链白皮书/)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/supply-chain-whitepapers\/$/
  )
  const desktopWhitepapersLink = page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: '供应链白皮书', exact: true })
  await expect(desktopWhitepapersLink).toHaveAttribute('href', '/supply-chain-whitepapers/')
  await expect(desktopWhitepapersLink).toHaveAttribute('aria-current', 'page')
  await expect(
    page.locator('footer').getByRole('link', { name: '供应链白皮书', exact: true })
  ).toHaveAttribute('href', '/supply-chain-whitepapers/')
  await expect(page.locator('#issues a[href$=".pdf"]')).toHaveCount(14)
  await expect(page.getByRole('heading', { level: 2, name: '供应链白皮书常见问题' })).toBeVisible()
  const firstFaqQuestion = '新亦源供应链白皮书是什么？与《森林期刊》有什么关系？'
  const firstFaqAnswer =
    '新亦源供应链白皮书是面向鞋服行业的仓配知识资料栏目，目前汇集新亦源出品的《森林期刊》，围绕云仓运营、退货质检、直播仓配与数字化实践提供阅读参考。栏目以业务问题组织阅读入口，原有 PDF 保留刊名和期次；引用具体内容时，应以原刊正文为准。'
  const firstFaq = page.locator('details').filter({ hasText: firstFaqQuestion })
  await expect(firstFaq).toHaveAttribute('open', '')
  await expect(firstFaq.getByText(firstFaqAnswer, { exact: true })).toBeVisible()
  await firstFaq.locator('summary').click()
  await expect(firstFaq).not.toHaveAttribute('open', '')
  await firstFaq.locator('summary').click()
  await expect(firstFaq).toHaveAttribute('open', '')
  await expect(firstFaq).toContainText(firstFaqAnswer)
  const structuredData = await page.locator('script[type="application/ld+json"]').allTextContents()
  expect(structuredData.join('\n')).toContain(firstFaqQuestion)
  expect(structuredData.join('\n')).toContain(firstFaqAnswer)
  for (const [from, location] of [
    ['/senlinqikan?source=legacy', '/supply-chain-whitepapers/?source=legacy'],
    ['/senlinqikan/?source=legacy-slash', '/supply-chain-whitepapers/?source=legacy-slash'],
    ['/supply-chain-whitepapers?source=canonical', '/supply-chain-whitepapers/?source=canonical'],
  ]) {
    const redirect = await page.request.get(from, { maxRedirects: 0 })
    expect(redirect.status(), `${from} should permanently redirect`).toBe(301)
    expect(redirect.headers().location).toBe(location)
  }
  expect((await page.request.get('/senlinqikan/pdf/14.pdf')).ok()).toBe(true)
  expect((await page.request.get('/senlinqikan/covers/14.jpg')).ok()).toBe(true)
  expect(await (await page.request.get('/sitemap.xml')).text()).toContain(
    'supply-chain-whitepapers'
  )
  expect(await (await page.request.get('/llms.txt')).text()).toContain('供应链白皮书')
  await page.goto('/en/smart-shipping')
  await expect(page.locator('.yd-interface figure')).toHaveCount(3)
  await expect(page.locator('.yd-flow li')).toHaveCount(6)
  await expect(page.locator('.yd-scenarios article')).toHaveCount(3)
})
