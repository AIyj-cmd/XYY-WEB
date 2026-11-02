import { expect, test } from '@playwright/test'
import {
  listCoverImageId,
  startEnglishNewsFixture,
  type EnglishNewsFixture,
} from '../helpers/english-news-fixture'

const artifactDirectory =
  process.env.PLAYWRIGHT_NEWS_UI_ARTIFACTS_DIR ?? 'output/news-ui/xyy-20261102-04/luna'
const coverSource = `https://56xyy.com/assets/${listCoverImageId}`

let fixture: EnglishNewsFixture

test.describe.serial('news presentation', () => {
  test.beforeAll(async () => {
    fixture = await startEnglishNewsFixture()
  })

  test.afterAll(async () => {
    await fixture?.app.close()
    await fixture?.cms.close()
  })

  test.beforeEach(async () => {
    fixture.cms.setMode('ok')
    fixture.cms.setChineseRecords(fixture.chineseRecords)
    fixture.cms.setEnglishRecords(fixture.englishRecords)
  })

  test.beforeEach(async ({ page }) => {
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

  test('keeps cover metadata while rendering an authored body image only once', async ({
    page,
  }) => {
    fixture.cms.setChineseRecords(
      fixture.chineseRecords.map((record) =>
        record.slug === 'english-news-live'
          ? { ...record, content: `<p>中文正文。</p><img src="${coverSource}" alt="正文封面" />` }
          : record
      )
    )
    fixture.cms.setEnglishRecords(
      fixture.englishRecords.map((record) =>
        record.slug === 'english-news-live'
          ? {
              ...record,
              content: `<p>Visible English body content.</p><img src="${coverSource}" alt="Body cover" />`,
            }
          : record
      )
    )

    for (const path of ['/news/english-news-live', '/en/news/english-news-live']) {
      await page.goto(`${fixture.app.url}${path}`)
      await expect(page.locator('article figure img')).toHaveCount(0)
      const bodyImage = page.locator('[itemprop="articleBody"] img')
      await expect(bodyImage).toHaveCount(1)
      await bodyImage.scrollIntoViewIfNeeded()
      await expect
        .poll(() => bodyImage.evaluate((image) => (image as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0)
      await expect(bodyImage).toHaveAttribute(
        'src',
        new RegExp(`/api/cms-assets/${listCoverImageId}`)
      )
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        new RegExp(listCoverImageId)
      )
      const schemas = await page.locator('script[type="application/ld+json"]').allTextContents()
      expect(schemas.some((schema) => schema.includes(listCoverImageId))).toBe(true)
    }
  })

  test('matches the Chinese row layout across desktop, tablet, and mobile widths', async ({
    page,
  }) => {
    for (const [width, height] of [
      [1440, 900],
      [768, 900],
      [390, 844],
      [360, 844],
    ]) {
      await page.setViewportSize({ width, height })
      await page.goto(`${fixture.app.url}/en/news`)
      const firstCard = page.locator('[aria-labelledby="news-list-heading"] article').first()
      const geometry = await firstCard.evaluate((card) => {
        const link = card.querySelector('a')!
        const image = link.children[0].getBoundingClientRect()
        const content = link.children[1].getBoundingClientRect()
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          cardWidth: card.getBoundingClientRect().width,
          image: { left: image.left, right: image.right, top: image.top, bottom: image.bottom },
          content: {
            left: content.left,
            right: content.right,
            top: content.top,
            bottom: content.bottom,
          },
        }
      })
      expect(geometry.overflow, `${width}px horizontal overflow`).toBeLessThanOrEqual(0)
      expect(geometry.cardWidth).toBeLessThanOrEqual(width)
      if (width >= 768) {
        expect(geometry.image.right).toBeLessThanOrEqual(geometry.content.left + 1)
        expect(geometry.image.top).toBeLessThanOrEqual(geometry.content.top)
      } else {
        expect(geometry.image.bottom).toBeLessThanOrEqual(geometry.content.top + 1)
        expect(geometry.image.left).toBeCloseTo(geometry.content.left, 0)
      }
      if (width === 1440 || width === 390) {
        await firstCard.scrollIntoViewIfNeeded()
        await page.screenshot({ path: `${artifactDirectory}/english-list-${width}.png` })
      }
    }
  })

  test('keeps no-cover fallback and empty English collection readable', async ({ page }) => {
    fixture.cms.setEnglishRecords(
      fixture.englishRecords.map((record) => ({ ...record, cover_image: null }))
    )
    await page.goto(`${fixture.app.url}/en/news`)
    await expect(page.locator('[aria-labelledby="news-list-heading"] img')).toHaveCount(0)
    await expect(page.getByText('XINYIYUAN insights').first()).toBeVisible()

    fixture.cms.setEnglishRecords([])
    const response = await page.goto(`${fixture.app.url}/en/news`)
    expect(response?.status()).toBe(200)
    await expect(
      page.getByRole('heading', { name: 'No published English insights yet' })
    ).toBeVisible()
  })
})
