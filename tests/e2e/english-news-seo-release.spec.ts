import { expect, test, type Page } from '@playwright/test'
import {
  startEnglishNewsFixture,
  type ChineseNewsFixtureRecord,
  type EnglishNewsFixture,
  type EnglishNewsFixtureRecord,
} from '../helpers/english-news-fixture'

const slugs = [
  'logistics-tracking-visualization',
  'xinyiyuan-15-years-growth',
  'cloud-warehouse-20q',
  'xyy-2027-strategy',
  'xinyiyuan-2026-qimingxing-graduation',
  'xinyiyuan-dongguan-yungu-mid-autumn',
  'xinyiyuan-2026-guangdong-fashion-week',
  'xinyiyuan-2026-chwe-shenzhen-expo',
  'xinyiyuan-zhaoqing-team-building-2026',
  'xinyiyuan-2026-cadre-training',
  'xinyiyuan-2026-logistics-forum',
  '2026-rising-stars-launch',
  'xingtai-warehouse-opening',
  'school-and-enterprise',
  'morning-star-phase-2',
] as const

const paths = slugs.map((slug) => `/en/news/${slug}`)
const categoryPaths = ['/en/news/category/industry-news'] as const
const compact = (value: string) => value.replace(/\s+/g, ' ').trim()

function records() {
  return slugs.map((slug, index) => {
    const title = `Reviewed English insight ${index + 1}`
    const summary =
      'A reviewed English insight explains apparel fulfilment operations, warehouse coordination, inspection boundaries and delivery planning for brand teams.'
    const content = `<p>${summary}</p><p>The article records the published context, operating scope and practical considerations without changing the source facts.</p>`
    const shared = {
      id: 7000 + index,
      status: 'published' as const,
      title,
      slug,
      summary,
      content,
      category: 'industry-news',
      published_at: `2026-10-${String(index + 1).padStart(2, '0')}T08:00:00Z`,
      legacy_news_id: null,
    }
    return {
      english: shared satisfies EnglishNewsFixtureRecord,
      chinese: {
        ...shared,
        title: `中文资讯 ${index + 1}`,
        summary: '中文资讯摘要',
        content: '<p>中文正文。</p>',
      } satisfies ChineseNewsFixtureRecord,
    }
  })
}

async function installRequestGuard(page: Page, origin: string) {
  const violations: string[] = []
  await page.route('**/*', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.origin !== origin || !['GET', 'HEAD'].includes(request.method())) {
      violations.push(`${request.method()} ${request.url()}`)
      await route.abort()
      return
    }
    await route.continue()
  })
  return violations
}

async function checkPage(page: Page, origin: string, path: string) {
  await page.setViewportSize(
    process.env.SEO_VIEWPORT === 'mobile'
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 }
  )
  const violations = await installRequestGuard(page, origin)
  const response = await page.goto(`${origin}${path}`, { waitUntil: 'domcontentloaded' })
  expect(response?.status(), path).toBe(200)

  const title = await page.title()
  const description = await page.locator('meta[name="description"]').getAttribute('content')
  expect(title.length, path).toBeLessThanOrEqual(60)
  expect(description?.length, path).toBeGreaterThanOrEqual(70)
  expect(description?.length, path).toBeLessThanOrEqual(160)
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title)
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', title)
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
    'content',
    description ?? ''
  )
  await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute(
    'content',
    description ?? ''
  )

  const h1 = await page.locator('main h1').first().innerText()
  expect(compact(h1), path).not.toBe('')
  expect((await page.locator('main').innerText()).trim().length, path).toBeGreaterThan(80)
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
  await expect(page.locator('link[hreflang="en"]')).toHaveCount(1)
  await expect(page.locator('link[hreflang="zh-CN"]')).toHaveCount(1)
  await expect(page.locator('link[hreflang="x-default"]')).toHaveCount(1)

  const schemas = await page.locator('script[type="application/ld+json"]').allTextContents()
  const article = schemas
    .map((value) => JSON.parse(value) as Record<string, unknown>)
    .find((schema) => ['Article', 'NewsArticle'].includes(String(schema['@type'])))
  expect(article, path).toBeTruthy()
  expect(compact(String(article?.headline)), path).toBe(compact(h1))
  expect(article?.datePublished, path).toBeTruthy()
  expect(article?.dateModified, path).toBeTruthy()

  const overflow = await page.evaluate(
    () => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth
  )
  expect(overflow, `${path} @ ${process.env.SEO_VIEWPORT ?? 'desktop'}`).toBe(false)
  expect(violations).toEqual([])
}

let fixture: EnglishNewsFixture

test.describe.serial('15 English news SEO release contract with CMS fixture', () => {
  test.beforeAll(async () => {
    fixture = await startEnglishNewsFixture()
    const data = records()
    fixture.cms.setEnglishRecords(data.map(({ english }) => english))
    fixture.cms.setChineseRecords(data.map(({ chinese }) => chinese))
  })

  test.afterAll(async () => {
    await fixture?.app.close()
    await fixture?.cms.close()
  })

  test('sitemap includes all 15 published English news routes', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    const violations = await installRequestGuard(page, fixture.app.url)
    const response = await page.goto(`${fixture.app.url}/sitemap.xml`, {
      waitUntil: 'domcontentloaded',
    })
    expect(response?.status()).toBe(200)
    const locations = await page.locator('loc').allTextContents()
    const actualArticles = locations
      .map((location) => new URL(location).pathname)
      .filter((path) => path.startsWith('/en/news/') && !path.startsWith('/en/news/category/'))
      .sort()
    expect(actualArticles).toEqual([...paths].sort())
    const actualCategories = locations
      .map((location) => new URL(location).pathname)
      .filter((path) => path.startsWith('/en/news/category/'))
      .sort()
    expect(actualCategories).toEqual([...categoryPaths])
    expect(new Set(records().map(({ english }) => english.category))).toEqual(
      new Set(['industry-news'])
    )
    expect(violations).toEqual([])
  })

  test('industry category keeps its English canonical and published article collection', async ({
    page,
  }) => {
    const path = categoryPaths[0]
    const response = await page.goto(`${fixture.app.url}${path}`, { waitUntil: 'domcontentloaded' })
    expect(response?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `http://127.0.0.1:${process.env.PLAYWRIGHT_PORT ?? '4399'}${path}`
    )
    await expect(page.locator('main h1')).toContainText('Industry news')
    await expect(page.locator('[aria-labelledby="news-list-heading"] article')).toHaveCount(10)
    await expect(page.getByRole('link', { name: 'View all 15 articles' })).toHaveAttribute(
      'href',
      `${path}?all=1`
    )
  })

  for (const path of paths) {
    test(`English news SEO contract ${path}`, async ({ page }) => {
      await checkPage(page, fixture.app.url, path)
    })
  }
})
