import { expect, test } from '@playwright/test'
import { REDESIGN_ROUTE_EXPECTATIONS } from './service-redesign-routes'

test('shared service landing layout renders every visual variant', async ({ page }) => {
  // The complete route matrix needs a cumulative navigation budget.
  test.setTimeout(90_000)
  const serviceRoutes = [
    '/xiefu-yuncang',
    '/tuihuo-zhijian',
    '/huanan-xiefu-yuncang',
    '/huadong-xiefu-yuncang',
    '/b2b-mendian-cangpei',
    '/kuajing-yuncang',
    '/zhibo-cangpei',
    '/houzheng-xiufu',
  ]
  const editorialRoutes = new Set([
    '/huadong-xiefu-yuncang',
    '/b2b-mendian-cangpei',
    '/zhibo-cangpei',
  ])
  const heroMedia = new Map([
    ['/tuihuo-zhijian', 'tuihuo-zhijian'],
    ['/houzheng-xiufu', 'houzheng-xiufu'],
    ['/kuajing-yuncang', 'kuajing-yuncang'],
    ['/huadong-xiefu-yuncang', 'huadong-xiefu-yuncang'],
    ['/zhibo-cangpei', 'zhibo-cangpei'],
    ['/b2b-mendian-cangpei', 'b2b-mendian-cangpei'],
  ])

  for (const path of serviceRoutes) {
    const response = await page.goto(path)
    expect(response?.ok(), `${path} should return a successful response`).toBe(true)
    await expect(page.locator('#lp-h1')).toHaveCount(1)
    if (path === '/xiefu-yuncang') {
      await expect(page.locator('.footwear-page')).toHaveCount(1)
      await expect(page.locator('.signature')).toHaveCount(0)
      await expect(page.locator('.service-detail')).toHaveCount(0)
      await expect(page.locator('.service-faq')).toHaveCount(0)
      await expect(page.locator('.footwear-hero__video')).toHaveCount(1)
      await expect(page.locator('#footwear-fulfillment [role="tab"]')).toHaveCount(3)
      await expect(page.locator('.footwear-faq details')).toHaveCount(8)
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }))
      expect(dimensions.content, `${path} should not overflow`).toBeLessThanOrEqual(
        dimensions.viewport + 1
      )
      continue
    }
    const redesigned = REDESIGN_ROUTE_EXPECTATIONS.get(path)
    if (redesigned) {
      await expect(page.locator(redesigned.page)).toHaveCount(1)
      await expect(
        page.locator('.service-editorial, .signature, .service-detail, .service-faq')
      ).toHaveCount(0)
      await expect(page.locator(redesigned.video)).toHaveCount(1)
      for (const [selector, count] of redesigned.required) {
        await expect(page.locator(selector)).toHaveCount(count)
      }
      await expect(page.locator(redesigned.faq)).toHaveCount(path === '/zhibo-cangpei' ? 7 : 5)
      if (path === '/kuajing-yuncang' || path === '/huanan-xiefu-yuncang') {
        const mediaPath = `/videos/service-detail-heroes-clean-20260913/${path.slice(1)}`
        const heroVideo = page.locator(redesigned.video)
        await expect(heroVideo).toHaveAttribute('poster', `${mediaPath}.jpg`)
        await expect(heroVideo.locator('source')).toHaveAttribute('src', `${mediaPath}.mp4`)
      }
      const dimensions = await page.evaluate(() => ({
        viewport: innerWidth,
        content: document.documentElement.scrollWidth,
      }))
      expect(dimensions.content, `${path} should not overflow`).toBeLessThanOrEqual(
        dimensions.viewport + 1
      )
      continue
    }
    await expect(page.locator('.signature')).toHaveCount(1)
    await expect(page.locator('.service-detail')).toHaveCount(1)
    await expect(page.locator('.service-faq')).toHaveCount(1)
    const mediaName = heroMedia.get(path)
    expect(mediaName, `${path} should have dedicated hero media`).toBeTruthy()
    const heroVideo = page.locator('[data-service-hero-media]')
    const mediaPath = `/videos/service-detail-heroes-clean-20260913/${mediaName}`
    await expect(heroVideo).toHaveCount(1)
    await expect(heroVideo).toHaveAttribute('autoplay', '')
    await expect(heroVideo).toHaveAttribute('loop', '')
    await expect(heroVideo).toHaveAttribute('muted', '')
    await expect(heroVideo).toHaveAttribute('playsinline', '')
    await expect(heroVideo).not.toHaveAttribute('controls')
    await expect(heroVideo).toHaveAttribute('poster', `${mediaPath}.jpg`)
    await expect(heroVideo.locator('source')).toHaveAttribute('src', `${mediaPath}.mp4`)
    if (editorialRoutes.has(path)) {
      await expect(page.locator('.service-editorial')).toHaveCount(1)
      await expect(heroVideo).toHaveClass(/service-editorial-hero__video/)
      expect(
        await page.locator('.service-editorial .service-detail__features li').count()
      ).toBeGreaterThan(0)
    } else {
      await expect(page.locator('.service-editorial')).toHaveCount(0)
    }
    await expect(page.locator('[data-conversion-cta]')).toHaveCount(1)
    await expect(page.locator('.service-cta')).toHaveCount(0)
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }))
    expect(dimensions.content, `${path} should not overflow`).toBeLessThanOrEqual(
      dimensions.viewport + 1
    )
  }
})

test('desktop navigation keeps links clear of the language switch at narrower widths', async ({
  page,
}) => {
  await page.setViewportSize({ width: 640, height: 850 })
  await page.goto('/product')
  const header = page.locator('[data-header-overflow-ready="true"]')
  const overflow = header.locator('[data-header-overflow-menu]')
  await expect(overflow).toBeVisible()
  await overflow.locator('summary').click()
  const contact = overflow.getByRole('link', { name: '联系我们', exact: true })
  await expect(contact).toBeVisible()

  await page.setViewportSize({ width: 1196, height: 850 })
  await expect(overflow).toBeHidden()
  await expect
    .poll(() =>
      header.evaluate((element) => {
        const lastLink = element.querySelector('.site-header__desktop-navigation > a:last-child')!
        const languageSwitch = element.querySelector('[data-language-switch]')!
        return languageSwitch.getBoundingClientRect().left - lastLink.getBoundingClientRect().right
      })
    )
    .toBeGreaterThanOrEqual(8)
})

test('mobile overflow navigation and honors gallery remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/about')

  const overflowMenu = page.locator('[data-header-overflow-menu]')
  const bar = await page.locator('.site-header').evaluate((header) => {
    const box = (sel: string) => header.querySelector(sel)!.getBoundingClientRect()
    const links = Array.from(header.querySelectorAll('.site-header__desktop-navigation > a'))
      .filter((el) => !(el as HTMLElement).hidden)
      .map((el) => el.getBoundingClientRect())
    const logo = box('.site-header__logo')
    const lang = box('[data-language-switch]')
    return {
      count: links.length,
      pairGap: links[1] ? links[1].left - links[0].right : 0,
      edgeGap: Math.min(links[0].left - logo.right, lang.left - links[links.length - 1].right),
    }
  })
  expect(bar.count).toBeGreaterThanOrEqual(2)
  expect(bar.pairGap).toBeLessThanOrEqual(12)
  expect(bar.edgeGap).toBeGreaterThanOrEqual(8)
  await overflowMenu.locator('summary').click()
  const mobileLinks = page.locator(
    '.site-header__desktop-navigation a:visible, [data-header-overflow-menu][open] [data-header-overflow-link]:visible'
  )
  await expect(mobileLinks).toHaveCount(7)
  await expect(mobileLinks.filter({ hasText: '首页' }).first()).toBeVisible()
  await overflowMenu.locator('summary').click()

  const honors = page.getByRole('region', { name: '资质与荣誉', exact: true })
  const track = honors.getByRole('list', { name: '资质与荣誉', exact: true })
  const firstCertificate = track.getByRole('listitem').first().locator('img')
  await firstCertificate.scrollIntoViewIfNeeded()
  await expect(firstCertificate).toBeInViewport()
  await expect
    .poll(() => firstCertificate.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0)
  await honors.getByRole('button', { name: '向右浏览资质与荣誉' }).click()
  await expect.poll(() => track.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)

  await page.goto('/supply-chain-whitepapers/')
  const whitepaperMenu = page.locator('[data-header-overflow-menu]')
  if (await whitepaperMenu.isVisible()) await whitepaperMenu.locator('summary').click()
  const mobileWhitepapersLink = page.locator(
    '.site-header__desktop-navigation a:visible[href="/supply-chain-whitepapers/"], [data-header-overflow-menu][open] [data-header-overflow-link][href="/supply-chain-whitepapers/"]:visible'
  )
  await expect(mobileWhitepapersLink).toHaveAttribute('href', '/supply-chain-whitepapers/')
  await expect(mobileWhitepapersLink).toHaveAttribute('aria-current', 'page')
  await mobileWhitepapersLink.click()
  await expect(page).toHaveURL(/\/supply-chain-whitepapers\/$/)

  await page.goto('/cases')
  await expect(page.locator('#cases-grid .case-card')).toHaveCount(6)
  const mobileCasesWidth = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(mobileCasesWidth.content).toBeLessThanOrEqual(mobileCasesWidth.viewport + 1)
})

test('news page keeps category filters in content and supports CMS publishing', async ({
  page,
}) => {
  await page.goto('/news')

  await expect(page.getByRole('heading', { name: /鞋服仓配百科\s*读懂鞋服仓配/ })).toBeVisible()
  await expect(page.getByRole('group', { name: '文章分类筛选' })).toBeVisible()
  const whitepapersLink = page.locator('main a[href="/supply-chain-whitepapers/"]').first()
  await expect(whitepapersLink).toBeVisible()
  await expect(page.getByRole('heading', { name: '当前暂无已发布文章' })).toBeVisible()
  await expect(page.getByText('审核通过的文章会在这里自动发布')).toBeVisible()
  await expect(page.getByRole('heading', { name: '行业内容使用与更新说明' })).toBeVisible()
  await expect(page.locator('article')).toHaveCount(0)
  await whitepapersLink.click()
  await expect(page).toHaveURL(/\/supply-chain-whitepapers\/$/)
  await expect(page.getByRole('heading', { level: 1, name: '供应链白皮书' })).toBeVisible()
})
