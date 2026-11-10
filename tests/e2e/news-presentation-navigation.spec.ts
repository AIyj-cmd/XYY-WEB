import { expect, test } from '@playwright/test'
import { startEnglishNewsFixture, type EnglishNewsFixture } from '../helpers/english-news-fixture'

const artifactDirectory =
  process.env.PLAYWRIGHT_NEWS_UI_ARTIFACTS_DIR ?? 'output/news-ui/xyy-20261102-04/luna'

let fixture: EnglishNewsFixture

test.describe.serial('news presentation navigation', () => {
  test.beforeAll(async () => {
    fixture = await startEnglishNewsFixture()
  })

  test.afterAll(async () => {
    await fixture?.app.close()
    await fixture?.cms.close()
  })

  test.beforeEach(async ({ page }) => {
    fixture.cms.setMode('ok')
    fixture.cms.setChineseRecords(fixture.chineseRecords)
    fixture.cms.setEnglishRecords(fixture.englishRecords)
    await page.route('**/*', async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      if (
        !['GET', 'HEAD'].includes(request.method()) ||
        !['127.0.0.1', 'localhost'].includes(url.hostname)
      ) {
        await route.abort()
        return
      }
      await route.continue()
    })
  })

  test('keeps two neighboring cards as separate rows and does not crop a long title', async ({
    page,
  }) => {
    const longTitle =
      'A long English insight title for apparel fulfilment planning and returns operations'
    fixture.cms.setEnglishRecords(
      fixture.englishRecords.map((record, index) =>
        index === 0 ? { ...record, title: longTitle } : record
      )
    )

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`${fixture.app.url}/en/news`)
      const cards = page.locator('[aria-labelledby="news-list-heading"] article')
      await expect(cards).toHaveCount(2)
      const geometry = await cards.evaluateAll((items) =>
        items.slice(0, 2).map((item) => {
          const rect = item.getBoundingClientRect()
          return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom }
        })
      )
      expect(geometry[0].left).toBeCloseTo(geometry[1].left, 0)
      expect(geometry[0].right).toBeCloseTo(geometry[1].right, 0)
      expect(geometry[1].top).toBeGreaterThanOrEqual(geometry[0].bottom)
      const title = cards.first().locator('h3')
      await expect(title).toContainText(longTitle)
      const titleGeometry = await title.evaluate((element) => ({
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
        right: element.getBoundingClientRect().right,
        parentRight: element.parentElement!.getBoundingClientRect().right,
      }))
      expect(titleGeometry.scrollHeight).toBeLessThanOrEqual(titleGeometry.clientHeight + 1)
      expect(titleGeometry.right).toBeLessThanOrEqual(titleGeometry.parentRight + 1)
    }
    await page
      .locator('[aria-labelledby="news-list-heading"] article')
      .first()
      .scrollIntoViewIfNeeded()
    await page.screenshot({ path: `${artifactDirectory}/english-long-title-390.png` })
  })

  test('renders no-cover details in both languages with body text intact', async ({ page }) => {
    fixture.cms.setChineseRecords(
      fixture.chineseRecords.map((record) =>
        record.slug === 'english-news-live' ? { ...record, cover_image: null } : record
      )
    )
    fixture.cms.setEnglishRecords(
      fixture.englishRecords.map((record) =>
        record.slug === 'english-news-live' ? { ...record, cover_image: null } : record
      )
    )
    for (const path of ['/news/english-news-live', '/en/news/english-news-live']) {
      await page.goto(`${fixture.app.url}${path}`)
      await expect(page.locator('[itemprop="articleBody"]')).toContainText(
        path.startsWith('/en') ? 'Visible English body content.' : '中文正文。'
      )
      await expect(page.locator('article figure img')).toHaveCount(0)
      await expect(page.locator('[itemprop="articleBody"] img')).toHaveCount(0)
    }
  })

  test('keeps View all and category filtering behavior with more than ten records', async ({
    page,
  }) => {
    const base = fixture.englishRecords[0]
    const records = Array.from({ length: 12 }, (_, index) => ({
      ...base,
      id: 3000 + index,
      slug: `navigation-insight-${index}`,
      title: `Navigation insight ${index}`,
      summary: `Navigation summary ${index}.`,
      category: index === 11 ? 'logistics-guides' : 'industry-news',
      cover_image: null,
    }))
    fixture.cms.setEnglishRecords(records)

    await page.goto(`${fixture.app.url}/en/news`)
    await expect(page.locator('[aria-labelledby="news-list-heading"] article')).toHaveCount(10)
    const viewAll = page.getByRole('link', { name: 'View all 12 articles' })
    await expect(viewAll).toHaveAttribute('href', '/en/news?all=1')
    await viewAll.click()
    await expect(page).toHaveURL(/\/en\/news\?all=1$/)
    await expect(page.locator('[aria-labelledby="news-list-heading"] article')).toHaveCount(12)

    await page
      .locator('nav[aria-label="Insight categories"]')
      .getByRole('link', { name: 'Industry news', exact: true })
      .click()
    await expect(page).toHaveURL(/\/en\/news\/category\/industry-news$/)
    await expect(page.getByRole('heading', { name: 'Industry news', level: 2 })).toBeVisible()
    await expect(page.locator('[aria-labelledby="news-list-heading"] article')).toHaveCount(10)
    await expect(page.getByRole('link', { name: 'View all 11 articles' })).toHaveAttribute(
      'href',
      '/en/news/category/industry-news?all=1'
    )
  })
})
