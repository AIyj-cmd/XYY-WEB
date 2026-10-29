import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from '@playwright/test'
import sharp from 'sharp'
import { fixtureImageWidth, startNewsImageFixture } from '../helpers/news-image-fixture'

const manifest = JSON.parse(
  readFileSync(resolve(process.cwd(), 'src/data/site-images.json'), 'utf8')
) as { images: Record<string, { width: number; height: number }> }

let fixture: Awaited<ReturnType<typeof startNewsImageFixture>>

test.describe.serial('news body image proxy fixture', () => {
  test.beforeAll(async () => {
    fixture = await startNewsImageFixture()
  })

  test.afterAll(async () => {
    await fixture?.close()
  })

  test('renders six body images through the published asset proxy at desktop and mobile widths', async ({
    browser,
    request,
  }) => {
    const direct = await request.get(`${fixture.cmsUrl}/assets/${fixture.imageIds[0]}`)
    expect(direct.status()).toBe(403)

    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      const context = await browser.newContext({ viewport })
      const page = await context.newPage()
      await page.goto(`${fixture.app.url}/news/inline-image-fixture`)
      const images = page.locator('[itemprop="articleBody"] img')
      await expect(images).toHaveCount(6)
      expect(
        await images.evaluateAll(
          (elements) =>
            elements.filter((image) => image instanceof HTMLImageElement && image.naturalWidth > 0)
              .length
        )
      ).toBeLessThan(6)
      await images.first().scrollIntoViewIfNeeded()
      await expect
        .poll(() => images.first().evaluate((image) => (image as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0)
      await images.nth(2).scrollIntoViewIfNeeded()
      await expect(images.nth(2)).toHaveJSProperty('naturalWidth', fixtureImageWidth)
      if (viewport.width === 1440) {
        const rect = await images.nth(2).evaluate((element) => {
          const { width, height } = element.getBoundingClientRect()
          return { width, height }
        })
        expect(rect).toEqual({ width: fixtureImageWidth, height: 180 })
      }
      await expect(images.nth(2)).not.toHaveAttribute('srcset')
      await expect(images.nth(2)).toHaveAttribute('src', /variant=news-article-original/)
      await expect
        .poll(() =>
          images.evaluateAll((elements) =>
            elements
              .slice(0, 2)
              .every(
                (image) =>
                  image.getAttribute('srcset')?.includes('variant=news-article-640') &&
                  image.getAttribute('sizes')?.includes('calc(100vw - 2rem)')
              )
          )
        )
        .toBe(true)
      for (let index = 0; index < 6; index += 1) {
        const image = images.nth(index)
        await image.scrollIntoViewIfNeeded()
        await expect
          .poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth))
          .toBeGreaterThan(0)
      }
      await expect
        .poll(() =>
          images.evaluateAll((elements) =>
            elements.every(
              (image) =>
                image.getAttribute('src')?.includes('/api/cms-assets/') === true &&
                /variant=news-article-(?:1200|original)/.test(image.getAttribute('src') ?? '')
            )
          )
        )
        .toBe(true)
      await context.close()
    }

    const proxied = await request.get(`${fixture.app.url}/api/cms-assets/${fixture.imageIds[0]}`)
    expect(proxied.status()).toBe(200)
    expect(proxied.headers()['content-type']).toBe('image/png')
    for (const [variant, width, height] of [
      ['news-article-640', 640, 360],
      ['news-article-960', 960, 540],
      ['news-article-1200', 1200, 675],
    ] as const) {
      const transformed = await request.get(
        `${fixture.app.url}/api/cms-assets/${fixture.imageIds[0]}?variant=${variant}`
      )
      expect(transformed.status()).toBe(200)
      expect(transformed.headers()['content-type']).toBe('image/webp')
      await expect(sharp(await transformed.body()).metadata()).resolves.toMatchObject({
        width,
        height,
        format: 'webp',
      })
    }
    const original = await request.get(
      `${fixture.app.url}/api/cms-assets/${fixture.imageIds[0]}?variant=news-article-original`
    )
    expect(original.status()).toBe(200)
    await expect(sharp(await original.body()).metadata()).resolves.toMatchObject({
      width: fixtureImageWidth,
      height: 180,
      format: 'webp',
    })
    const newsHtml = await (await request.get(`${fixture.app.url}/news`)).text()
    const heroTag = newsHtml.match(/<img\b[^>]*news-fashion-hero-w1920[^>]*>/)?.[0]
    expect(heroTag).toBeDefined()
    for (const [attribute, value] of Object.entries({
      width: manifest.images['/news-fashion-hero.webp'].width,
      height: manifest.images['/news-fashion-hero.webp'].height,
    })) {
      const values = [...heroTag!.matchAll(new RegExp(`\\b${attribute}="(\\d+)"`, 'g'))].map(
        (match) => Number(match[1])
      )
      expect(values, `hero ${attribute} attributes`).toEqual([value])
    }
    expect(fixture.upstreamAssetRequests).toContain(fixture.imageIds[0])
  })

  test('returns 404 for draft and future inline image IDs without requesting their upstream bytes', async ({
    request,
  }) => {
    for (const id of [fixture.draftId, fixture.futureId]) {
      const response = await request.get(`${fixture.app.url}/api/cms-assets/${id}`)
      expect(response.status()).toBe(404)
      expect(fixture.upstreamAssetRequests).not.toContain(id)
    }
  })
})
