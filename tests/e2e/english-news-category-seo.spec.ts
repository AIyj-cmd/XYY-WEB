import { expect, test, type Page } from '@playwright/test'
import {
  startEnglishNewsFixture,
  type ChineseNewsFixtureRecord,
  type EnglishNewsFixture,
  type EnglishNewsFixtureRecord,
} from '../helpers/english-news-fixture'

let fixture: EnglishNewsFixture
const canonicalOrigin = `http://127.0.0.1:${process.env.PLAYWRIGHT_PORT ?? '4399'}`

const chineseRecords = (): ChineseNewsFixtureRecord[] =>
  [
    ['新亦源动态', 'XINYIYUAN 中文动态'],
    ['行业资讯', '鞋服供应链行业资讯'],
    ['物流干货', '鞋服仓配物流干货'],
  ].map(([category, title], index) => ({
    id: 8100 + index,
    status: 'published',
    title,
    slug: `category-chinese-${index}`,
    summary: `分类测试摘要 ${index + 1}`,
    content: `<p>分类测试正文 ${index + 1}。</p>`,
    category,
    published_at: '2026-11-01T08:00:00Z',
  }))

const englishRecords = (): EnglishNewsFixtureRecord[] =>
  [
    ['xinyiyuan-news', 'XINYIYUAN category news'],
    ['industry-news', 'Apparel industry category news'],
  ].map(([category, title], index) => ({
    id: 8200 + index,
    status: 'published',
    title,
    slug: `category-english-${index}`,
    summary: `A visible category summary ${index + 1}.`,
    content: `<p>A visible category article body ${index + 1}.</p>`,
    category,
    published_at: '2026-11-01T08:00:00Z',
    legacy_news_id: null,
  }))

async function expectCategoryPage(
  page: Page,
  path: string,
  expectedIntro: string,
  expectedArticle: string,
  alternate?: string
) {
  const response = await page.goto(`${fixture.app.url}${path}`, { waitUntil: 'domcontentloaded' })
  expect(response?.status(), path).toBe(200)
  await expect(page.locator('main h1')).toHaveCount(1)
  await expect(page.locator('main h1')).toBeVisible()
  await expect(page.locator('main')).toContainText(expectedIntro)
  if (path.startsWith('/news/'))
    await expect(page.locator('.site-header__desktop-navigation a[href="/news"]')).toHaveAttribute(
      'aria-current',
      'page'
    )
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${canonicalOrigin}${path}`
  )
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    'content',
    `${canonicalOrigin}${path}`
  )
  await expect(page.getByRole('link', { name: expectedArticle })).toHaveCount(1)
  await expect(page.locator('[aria-labelledby="news-list-heading"] article')).toHaveCount(1)
  const schemas = await page.locator('script[type="application/ld+json"]').allTextContents()
  expect(
    schemas
      .map((schema) => JSON.parse(schema))
      .some((schema) => schema['@type'] === 'CollectionPage')
  ).toBe(true)
  if (alternate) {
    await expect(page.locator('link[hreflang="zh-CN"], link[hreflang="en"]')).toHaveCount(2)
    const alternateLanguage = path.startsWith('/en/') ? 'zh-CN' : 'en'
    await expect(page.locator(`link[hreflang="${alternateLanguage}"]`)).toHaveAttribute(
      'href',
      `${canonicalOrigin}${alternate}`
    )
  } else {
    await expect(page.locator('link[hreflang]')).toHaveCount(0)
  }
}

test.describe.serial('news category SEO routes with local CMS fixture', () => {
  test.beforeAll(async () => {
    fixture = await startEnglishNewsFixture()
    fixture.cms.setChineseRecords(chineseRecords())
    fixture.cms.setEnglishRecords(englishRecords())
  })

  test.afterAll(async () => {
    await fixture?.app.close()
    await fixture?.cms.close()
  })

  test('serves the five authorized category pages with only valid language pairs', async ({
    page,
  }) => {
    await expectCategoryPage(
      page,
      '/news/category/xinyiyuan-news',
      '记录新亦源在鞋服仓配',
      'XINYIYUAN 中文动态',
      '/en/news/category/xinyiyuan-news'
    )
    await expectCategoryPage(
      page,
      '/news/category/industry-news',
      '聚焦鞋服仓配、退货质检',
      '鞋服供应链行业资讯',
      '/en/news/category/industry-news'
    )
    await expectCategoryPage(
      page,
      '/news/category/logistics-guides',
      '围绕云仓履约、退货质检',
      '鞋服仓配物流干货'
    )
    await expectCategoryPage(
      page,
      '/en/news/category/xinyiyuan-news',
      'Updates from XINYIYUAN',
      'XINYIYUAN category news',
      '/news/category/xinyiyuan-news'
    )
    await expectCategoryPage(
      page,
      '/en/news/category/industry-news',
      'Industry observations on apparel fulfilment',
      'Apparel industry category news',
      '/news/category/industry-news'
    )
  })

  test('permanently redirects authorized legacy filters without dropping other parameters', async ({
    request,
  }) => {
    const chinese = await request.get(
      `${fixture.app.url}/news?cat=%E8%A1%8C%E4%B8%9A%E8%B5%84%E8%AE%AF&all=1&source=fixture`,
      {
        maxRedirects: 0,
      }
    )
    expect(chinese.status()).toBe(301)
    expect(chinese.headers().location).toBe('/news/category/industry-news?all=1&source=fixture')
    const english = await request.get(
      `${fixture.app.url}/en/news?category=industry-news&all=1&source=fixture`,
      {
        maxRedirects: 0,
      }
    )
    expect(english.status()).toBe(301)
    expect(english.headers().location).toBe('/en/news/category/industry-news?all=1&source=fixture')
    expect((await request.get(`${fixture.app.url}/en/news/category/not-a-category`)).status()).toBe(
      404
    )
  })

  test('lists only categories with visible content in the sitemap', async ({ request }) => {
    const response = await request.get(`${fixture.app.url}/sitemap.xml`)
    const sitemap = await response.text()
    for (const path of [
      '/news/category/xinyiyuan-news',
      '/news/category/industry-news',
      '/news/category/logistics-guides',
      '/en/news/category/xinyiyuan-news',
      '/en/news/category/industry-news',
    ])
      expect(sitemap).toContain(`${path}</loc>`)
    expect(sitemap).not.toContain('/en/news/category/logistics-guides</loc>')
    expect(sitemap).not.toContain('/news/category/policy-updates</loc>')
  })

  test('drops an empty category from both its route and sitemap', async ({ request }) => {
    fixture.cms.setEnglishRecords(
      englishRecords().filter((record) => record.category !== 'industry-news')
    )
    expect(
      (
        await request.get(`${fixture.app.url}/en/news/category/industry-news`, { maxRedirects: 0 })
      ).status()
    ).toBe(404)
    expect(await (await request.get(`${fixture.app.url}/sitemap.xml`)).text()).not.toContain(
      '/en/news/category/industry-news</loc>'
    )
  })
})
