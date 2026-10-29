import { expect, test } from '@playwright/test'
import sharp from 'sharp'
import {
  listCoverImageId,
  startEnglishNewsFixture,
  type EnglishNewsFixture,
} from '../helpers/english-news-fixture'

let fixture: EnglishNewsFixture

test.describe.serial('Chinese and English news list images', () => {
  test.beforeAll(async () => {
    fixture = await startEnglishNewsFixture()
  })

  test.afterAll(async () => {
    await fixture?.app.close()
    await fixture?.cms.close()
  })

  test('serves controlled WebP variants for both list routes', async ({ page, request }) => {
    for (const path of ['/news', '/en/news']) {
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
        await page.goto(`${fixture.app.url}${path}`)
        const image = page.locator('[aria-labelledby="news-list-heading"] img').first()
        await image.scrollIntoViewIfNeeded()
        await expect
          .poll(() => image.evaluate((item) => (item as HTMLImageElement).currentSrc))
          .toMatch(new RegExp(`/api/cms-assets/${listCoverImageId}\\?variant=news-card-(480|768)`))
        const currentSrc = await image.evaluate((item) => (item as HTMLImageElement).currentSrc)
        const variantWidth = Number(currentSrc.match(/news-card-(480|768)/)?.[1])
        expect(variantWidth).toBeGreaterThan(0)
        const response = await request.get(currentSrc)
        expect(response.status()).toBe(200)
        expect(response.headers()['content-type']).toBe('image/webp')
        await expect(sharp(await response.body()).metadata()).resolves.toMatchObject({
          width: variantWidth,
          height: Math.round((variantWidth * 2) / 3),
          format: 'webp',
        })
      }
    }
  })
})
