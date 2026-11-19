import { expect, test } from '@playwright/test'

const keyRoutes = [
  '/',
  '/tuihuo-zhijian',
  '/kuajing-yuncang',
  '/wuliu-shuzihua',
  '/yundao-zhineng-jijian',
  '/contact',
]

async function readTextBounds(page: import('@playwright/test').Page) {
  return page.locator('h1').evaluate((heading) => {
    const textNodes: Text[] = []
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode as Text
      if (node.textContent?.trim()) textNodes.push(node)
    }
    return textNodes.flatMap((node) => {
      const range = document.createRange()
      range.selectNodeContents(node)
      return Array.from(range.getClientRects())
        .filter((rect) => rect.width > 0 && rect.height > 0)
        .map(({ left, right, top, bottom }) => ({ left, right, top, bottom }))
    })
  })
}

test('key Chinese pages keep one H1, canonical metadata, and viewport bounds', async ({
  page,
}, testInfo) => {
  const viewport =
    testInfo.project.name === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  await page.setViewportSize(viewport)
  for (const path of keyRoutes) {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    const response = await page.goto(path)
    expect(response?.status(), `${path} response`).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await page.evaluate(() => document.fonts.ready)
    await expect
      .poll(() => page.locator('h1').evaluate((heading) => getComputedStyle(heading).opacity))
      .toBe('1')
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S+/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new URL(path, testInfo.project.use.baseURL!).href
    )
    const bounds = await readTextBounds(page)
    expect(bounds, `${path} ${viewport.width}px H1 has text ranges`).not.toEqual([])
    for (const rect of bounds) {
      expect(rect.left, `${path} ${viewport.width}px H1 left`).toBeGreaterThanOrEqual(-0.5)
      expect(rect.right, `${path} ${viewport.width}px H1 right`).toBeLessThanOrEqual(
        viewport.width + 0.5
      )
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      viewport.width
    )
    expect(errors, `${path} page errors`).toEqual([])
    await page.screenshot({
      path: testInfo.outputPath(
        `key-${path === '/' ? 'home' : path.slice(1)}-${viewport.width}.png`
      ),
      fullPage: false,
    })
  }
})

test('unknown Chinese news is a true noindex 404 with an encoded self canonical', async ({
  page,
  request,
}, testInfo) => {
  const slug = 'xyy-seo-audit-nonexistent-20261030-02'
  const path = `/news/${slug}`
  const response = await request.get(path, { maxRedirects: 0 })
  expect(response.status()).toBe(404)
  expect(response.headers().location).toBeUndefined()

  await page.goto(path)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    new URL(path, testInfo.project.use.baseURL!).href
  )
  await expect(page.locator('link[hreflang]')).toHaveCount(0)
  await expect(page.locator('h1')).toHaveText('资讯未找到')
  await expect(page.getByRole('link', { name: '返回鞋服仓配百科' })).toHaveAttribute(
    'href',
    '/news'
  )
})

test('return inspection H1 text stays complete in Chinese and English at target widths', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const cases = [
    ['/tuihuo-zhijian', '服装退货质检与二次上架服务', 'zh'],
    ['/en/returns-inspection', 'Apparel returns inspection and re-listing', 'en'],
  ] as const
  for (const [path, expected, locale] of cases) {
    for (const width of [1440, 390, 360]) {
      await page.setViewportSize({ width, height: width >= 768 ? 900 : 844 })
      await page.goto(path, { waitUntil: 'domcontentloaded' })
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator('h1')).toHaveText(expected)
      await expect
        .poll(() => page.locator('h1').evaluate((heading) => getComputedStyle(heading).opacity))
        .toBe('1')
      const bounds = await readTextBounds(page)
      expect(bounds, `${locale} ${width}px H1 has text ranges`).not.toEqual([])
      for (const rect of bounds) {
        expect(rect.left, `${locale} ${width}px H1 left`).toBeGreaterThanOrEqual(-0.5)
        expect(rect.right, `${locale} ${width}px H1 right`).toBeLessThanOrEqual(width + 0.5)
      }
      await page.screenshot({
        path: testInfo.outputPath(`return-${locale}-${width}.png`),
        fullPage: false,
      })
    }
  }
})

test('English apparel pickup card uses the contract-limited same-day wording', async ({ page }) => {
  await page.goto('/en/apparel-fulfillment')
  const pickupCard = page.locator('.apparel-assurance__head dl')
  await expect(pickupCard).toContainText('Pickup arrangement')
  await expect(pickupCard).toContainText(
    'Orders submitted on the same day are collected the same day, subject to the agreed contract'
  )
  await expect(pickupCard).not.toContainText('Dispatch follows')
  await expect(pickupCard).not.toContainText(/By 18:00|24:00|18:00/)
})
