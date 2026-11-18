import { expect, test, type Locator, type Page } from '@playwright/test'

const sources = {
  quality: {
    logo: '/images/external-reports/gz-logo.png',
    title: '鞋服 QC 培训实践',
    publisher: '广检集团',
    summary:
      '广检集团报道，双方于 2023 年 7 月联合举办鞋服 QC 技能培训，内容包括理论讲解、实物操作与考试。',
    external: 'https://www.gzgjjt.cn/1777.html',
    anchor: '/about#external-report-quality-training',
  },
  digital: {
    logo: '/images/external-reports/ittx-logo.svg',
    title: '仓储数字化合作案例',
    publisher: '通天晓软件',
    summary:
      '公开案例介绍了通天晓 WMS 与订单履约中心物流管理系统的协同，覆盖入库、库存、拣货与复核等作业环节。',
    external: 'https://www.ittx.com.cn/customer/67.html',
    anchor: '/about#external-report-digital-wms',
  },
  campus: {
    logo: '/images/external-reports/college-logo.png',
    title: '校园宣讲与人才交流',
    publisher: '广州华南商贸职业学院经济管理学院',
    summary:
      '院校官网报道新亦源开展校园招聘宣讲，介绍岗位环境与员工培养安排，促进企业和物流专业学生交流。',
    external:
      'https://jmxy.scbt.edu.cn/html/jmxy/jiaoxuekeyan1256/xiaoqihezuo1260/2073732573846130689.html',
    anchor: '/about#external-report-campus-talk',
  },
  jmpt: {
    logo: '/images/external-reports/jmpt-logo.webp',
    title: '江门职院专场招聘宣讲',
    publisher: '江门职业技术学院经济管理学院',
    summary:
      '2025 年 11 月 12 日，新亦源面向该院毕业生介绍仓储管理、供应链数据分析等岗位，并提供岗位匹配、简历优化和面试指导。',
    external: 'https://www.jmpt.edu.cn/info/1411/190801.htm',
    anchor: '/about#external-report-jmpt-recruitment-talk',
  },
  industry: {
    logo: '/images/external-reports/translog-logo.png',
    title: '鞋服云仓与退货质检实践',
    publisher: '物流进化',
    summary:
      '物流进化通过与新亦源团队交流，介绍其专注鞋服云仓、建设退货质检体系及推进作业标准化的实践。',
    external: 'https://translog.cn/article/cmv0f12uq0036maoqpgqd65ph',
    anchor: '/about#external-report-industry-profile',
  },
  aurorago: {
    logo: '/images/external-reports/aurorago-logo.webp',
    title: '鞋服云仓质检与品牌协同实践',
    publisher: '极光出海（来源：物流进化）',
    summary: '极光出海转载物流进化对新亦源的访谈，介绍退货质检、后整修复及品牌供应商协同管理实践。',
    external: 'https://www.aurorago.cn/?dx/1672.html',
    anchor: '/about#external-report-aurorago-reprint',
  },
} as const

const expectedSources = Object.values(sources)

async function guard(page: Page) {
  const violations: string[] = []
  await page.route('**/*', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.hostname !== '127.0.0.1' || !['GET', 'HEAD'].includes(request.method())) {
      violations.push(`${request.method()} ${request.url()}`)
      await route.abort()
      return
    }
    await route.continue()
  })
  return violations
}

async function assertNoOverflow(page: Page, label: string) {
  const metrics = await page.evaluate(() => ({
    width: innerWidth,
    scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
  }))
  expect(metrics.scrollWidth, label).toBeLessThanOrEqual(metrics.width)
}

async function waitForRenderedText(locator: Locator, text: string) {
  await expect(locator).toBeVisible()
  await expect.poll(async () => locator.innerText()).toContain(text)
  await expect
    .poll(async () => locator.evaluate((element) => getComputedStyle(element).opacity))
    .toBe('1')
  await expect
    .poll(async () => locator.evaluate((element) => getComputedStyle(element).visibility))
    .toBe('visible')
}

test.describe('external report references', () => {
  test('about page exposes all listed sources in SSR and internal anchors resolve', async ({
    page,
  }, testInfo) => {
    const violations = await guard(page)
    const response = await page.goto('/about', { waitUntil: 'domcontentloaded' })
    expect(response?.status()).toBe(200)
    const html = await response?.text()
    for (const source of expectedSources) {
      expect(html).toContain(source.title)
      expect(html).toContain(source.external)
    }
    await expect(page.locator('.company-press li')).toHaveCount(expectedSources.length)
    await expect(page.locator('.company-press time')).toHaveCount(0)

    for (const source of expectedSources) {
      const card = page.locator(`#${source.anchor.split('#')[1]}`)
      await expect(card).toHaveCount(1)
      await expect(card).toContainText(source.title)
      await expect(card).toContainText(source.summary)
      await expect(card).toContainText(source.publisher)
      const logo = card.getByRole('img', { name: /标识$/ })
      await expect(logo).toHaveAttribute('src', source.logo)
      await logo.scrollIntoViewIfNeeded()
      await expect
        .poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0)
      await expect(card.locator('a')).toHaveAttribute('href', source.external)
      await expect(card.locator('a')).toHaveAttribute('target', '_blank')
      await expect(card.locator('a')).toHaveAttribute('rel', 'noopener noreferrer')
    }

    for (const width of [1440, 390, 360]) {
      await page.setViewportSize({ width, height: 900 })
      await page.locator('.company-press li').first().scrollIntoViewIfNeeded()
      for (const source of expectedSources) {
        await waitForRenderedText(page.locator(`#${source.anchor.split('#')[1]}`), source.publisher)
      }
      await assertNoOverflow(page, `about @ ${width}px`)
      await page.locator('.company-press').screenshot({
        path: testInfo.outputPath(`about-${width}.png`),
      })
    }

    await page.goto(sources.jmpt.anchor, { waitUntil: 'domcontentloaded' })
    await expect(page.locator('#external-report-jmpt-recruitment-talk')).toBeVisible()
    expect(page.url()).toContain(sources.jmpt.anchor)
    for (const link of await page.locator('.company-press a').all()) {
      await link.focus()
      await expect(link).toBeFocused()
    }
    expect(violations).toEqual([])
  })

  test('service source binding retains consultation links', async ({ page }) => {
    for (const [path, expected, absent, industry] of [
      ['/tuihuo-zhijian', sources.quality, sources.digital, sources.industry],
      ['/wuliu-shuzihua', sources.digital, sources.quality, sources.industry],
    ] as const) {
      const violations = await guard(page)
      for (const width of [1440, 390, 360]) {
        await page.setViewportSize({ width, height: 900 })
        const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
        expect(response?.status(), `${path} @ ${width}px`).toBe(200)
        await expect(page.getByText(expected.title, { exact: true })).toBeVisible()
        await expect(page.getByText(absent.title, { exact: true })).toHaveCount(0)
        await expect(page.getByText(industry.title, { exact: true })).toHaveCount(0)
        await expect(page.locator('[data-conversion-cta] a:visible').first()).toBeVisible()
        const reference = page.locator('.external-report-reference')
        await reference.scrollIntoViewIfNeeded()
        await waitForRenderedText(reference, expected.title)
        await waitForRenderedText(reference.locator('h2'), expected.title)
        await waitForRenderedText(reference.locator('p').nth(1), expected.publisher.slice(0, 3))
        await expect(reference.locator('h2')).not.toHaveAttribute('data-service-detail-reveal')
        await expect(reference.locator('p').nth(1)).not.toHaveAttribute(
          'data-service-detail-reveal'
        )
        await assertNoOverflow(page, `${path} @ ${width}px`)
      }
      const sourceLink = page.locator(`a[href="${expected.external}"]`).first()
      await expect(sourceLink).toHaveAttribute('target', '_blank')
      await expect(sourceLink).toHaveAttribute('rel', 'noopener noreferrer')
      expect(violations).toEqual([])
    }
  })

  test('homepage references are route-specific and English pages have no added Chinese cards', async ({
    page,
  }, testInfo) => {
    const violations = await guard(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(page.locator(`a[href="${sources.quality.anchor}"]`)).toBeVisible()
    await expect(page.locator(`a[href="${sources.digital.anchor}"]`)).toBeVisible()
    await expect(
      page.locator('#external-report-campus-talk, #external-report-industry-profile')
    ).toHaveCount(0)
    const homepageQualityLink = page.locator(`a[href="${sources.quality.anchor}"]`).first()
    await homepageQualityLink.scrollIntoViewIfNeeded()
    await expect(homepageQualityLink).toBeInViewport()
    await assertNoOverflow(page, 'homepage @ 390px')
    await page.screenshot({ path: testInfo.outputPath('home-390.png') })
    for (const anchor of [sources.quality.anchor, sources.digital.anchor]) {
      await page.goto('/', { waitUntil: 'domcontentloaded' })
      const link = page.locator(`a[href="${anchor}"]`).first()
      await link.scrollIntoViewIfNeeded()
      await expect(link).toBeInViewport()
      await link.click()
      await expect(page).toHaveURL(new RegExp(`${anchor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`))
      await expect(page.locator(`#${anchor.split('#')[1]}`)).toBeInViewport()
    }
    for (const path of ['/en', '/en/about', '/en/returns-inspection']) {
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
      expect(response?.status(), path).toBe(200)
      await expect(page.locator('.external-reports, .external-report-reference')).toHaveCount(0)
      await assertNoOverflow(page, `${path} @ 390px`)
    }
    expect(violations).toEqual([])
  })
})
