import { expect, test } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { startEnglishNewsFixture, type EnglishNewsFixture } from '../helpers/english-news-fixture'

let fixture: EnglishNewsFixture
const categories = ['行业资讯', '物流干货', '政策解读', '卖家指南', '新亦源动态']

test.describe.serial('Chinese seller guides', () => {
  test.beforeAll(async () => {
    fixture = await startEnglishNewsFixture()
    fixture.cms.setChineseRecords(
      categories.map((category, index) => ({
        id: 9000 + index,
        status: 'published',
        title: `分类文章 ${index}`,
        slug: `guide-fixture-${index}`,
        summary: '测试摘要',
        content: '<p>原文正文</p>',
        category,
        published_at: '2026-11-01T08:00:00Z',
      }))
    )
    await mkdir('output/playwright/XYY-20261117-01', { recursive: true })
  })
  test.afterAll(async () => {
    await fixture?.app.close()
    await fixture?.cms.close()
  })

  test.beforeEach(async ({ page }) => {
    await page.route('**/*', async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      if (
        !['GET', 'HEAD'].includes(request.method()) ||
        !['127.0.0.1', 'localhost'].includes(url.hostname)
      )
        return route.abort()
      await route.continue()
    })
  })

  for (const width of [1440, 390]) {
    test(`category and article at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`${fixture.app.url}/news`)
      await expect(page.locator('main h1')).toContainText('鞋服仓配百科')
      await expect(page.locator('[aria-label="文章分类筛选"] a')).toHaveText([
        '全部',
        '卖家指南',
        '新亦源动态',
      ])
      if (width === 390) {
        await page.getByLabel('更多导航').click()
        await expect(page.locator('.site-header__mobile-menu a[href="/news"]')).toHaveText(
          '鞋服仓配百科'
        )
      } else {
        await expect(page.locator('.site-header__desktop-navigation a[href="/news"]')).toHaveText(
          '鞋服仓配百科'
        )
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true
      )
      await page.screenshot({
        path: `output/playwright/XYY-20261117-01/news-home-${width}.png`,
        fullPage: true,
        scale: 'css',
      })
      await page.goto(`${fixture.app.url}/news/category/seller-guides`)
      const cards = page.locator('[aria-labelledby="news-list-heading"] article')
      await expect(cards).toHaveCount(4)
      for (let i = 0; i < 4; i++)
        await expect(page.locator('[aria-labelledby="news-list-heading"]')).toContainText(
          `分类文章 ${i}`
        )
      await expect(page.locator('[aria-labelledby="news-list-heading"]')).not.toContainText(
        '分类文章 4'
      )
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true
      )
      await page.screenshot({
        path: `output/playwright/XYY-20261117-01/seller-guides-${width}.png`,
        fullPage: true,
        scale: 'css',
      })
      await page.goto(`${fixture.app.url}/news/guide-fixture-0`)
      await expect(page.locator('main')).toContainText('卖家指南')
      await expect(page.locator('main')).toContainText('鞋服仓配百科')
      await expect(page.locator('main')).toContainText('原文正文')
      await page.screenshot({
        path: `output/playwright/XYY-20261117-01/seller-detail-${width}.png`,
        fullPage: true,
        scale: 'css',
      })
    })
  }
  for (const width of [640, 768]) {
    test(`navigation links remain separate at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`${fixture.app.url}/news`)
      const boxes = await page
        .locator('.site-header__desktop-navigation a:visible')
        .evaluateAll((links) =>
          links.map((link) => {
            const rect = link.getBoundingClientRect()
            return { left: rect.left, right: rect.right }
          })
        )
      expect(boxes.length).toBeGreaterThan(0)
      for (let i = 1; i < boxes.length; i++)
        expect(boxes[i].left).toBeGreaterThanOrEqual(boxes[i - 1].right)
      const language = await page.locator('#site-language-switch').boundingBox()
      expect(language).not.toBeNull()
      expect(boxes.at(-1)!.right).toBeLessThanOrEqual(language!.x)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true
      )
      if (width === 640)
        await page.screenshot({
          path: 'output/playwright/XYY-20261117-01/news-home-640.png',
          fullPage: true,
          scale: 'css',
        })
    })
  }
  test('redirects legacy routes and filters preserving other parameters', async ({ request }) => {
    for (const slug of ['industry-news', 'logistics-guides', 'policy-updates']) {
      const response = await request.get(
        `${fixture.app.url}/news/category/${slug}?all=1&source=test`,
        { maxRedirects: 0 }
      )
      expect(response.status()).toBe(301)
      expect(response.headers().location).toBe('/news/category/seller-guides?all=1&source=test')
    }
    for (const category of categories.slice(0, 3)) {
      const response = await request.get(
        `${fixture.app.url}/news?cat=${encodeURIComponent(category)}&all=1&source=test`,
        { maxRedirects: 0 }
      )
      expect(response.status()).toBe(301)
      expect(response.headers().location).toBe('/news/category/seller-guides?all=1&source=test')
    }
  })
})
