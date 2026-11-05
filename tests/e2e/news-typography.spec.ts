import { mkdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { startEnglishNewsFixture, type EnglishNewsFixture } from '../helpers/english-news-fixture'
import { loadNewsArticleLiveBody, semanticBody } from '../helpers/news-typography-fixture'

const artifactDirectory =
  process.env.PLAYWRIGHT_NEWS_TYPOGRAPHY_ARTIFACTS_DIR ??
  'output/playwright/xyy-20261105-02/repair/luna'

// The user-supplied public HTML is optional evidence, not a clean-checkout dependency.
const articleLiveBody = process.env.NEWS_ARTICLE_SAMPLE_HTML
  ? loadNewsArticleLiveBody(process.env.NEWS_ARTICLE_SAMPLE_HTML)
  : undefined

let fixture: EnglishNewsFixture

test.describe.serial('news article typography', () => {
  test.beforeAll(async () => {
    fixture = await startEnglishNewsFixture()
    mkdirSync(artifactDirectory, { recursive: true })
    const chinese = fixture.chineseRecords.map((record) =>
      record.slug === 'english-news-live'
        ? { ...record, content: semanticBody }
        : record.slug === 'english-news-related' && articleLiveBody
          ? { ...record, content: articleLiveBody }
          : record
    )
    const english = fixture.englishRecords.map((record) =>
      record.slug === 'english-news-live'
        ? { ...record, content: semanticBody.replaceAll('退货', 'Returns') }
        : record
    )
    fixture.cms.setChineseRecords(chinese)
    fixture.cms.setEnglishRecords(english)
  })

  test.afterAll(async () => {
    await fixture?.app.close()
    await fixture?.cms.close()
  })

  test.beforeEach(async ({ page }) => {
    await page.context().routeWebSocket('**/*', (webSocket) => webSocket.close())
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

  for (const width of [1440, 390]) {
    test(`renders the user article-live body fixture at ${width}px`, async ({ page }) => {
      test.skip(!articleLiveBody, 'Set NEWS_ARTICLE_SAMPLE_HTML to the saved public HTML sample')
      await page.setViewportSize({ width, height: 900 })
      const response = await page.goto(`${fixture.app.url}/news/english-news-related`)
      expect(response?.status()).toBe(200)
      const body = page.locator('[itemprop="articleBody"]')
      await expect(body).toBeVisible()
      const preservation = await body.evaluate((element, source) => {
        const original = new DOMParser().parseFromString(
          source.replace(/<img\b[^>]*>/gi, ''),
          'text/html'
        ).body
        const text = (node: Element) => node.textContent?.replace(/\s+/g, ' ').trim()
        const cells = (node: Element) => Array.from(node.querySelectorAll('th, td'), text)
        return {
          originalText: text(original),
          renderedText: text(element),
          originalCells: cells(original),
          renderedCells: cells(element),
          headingCount: element.querySelectorAll('h2').length,
        }
      }, articleLiveBody!)
      expect(preservation.renderedText).toBe(preservation.originalText)
      expect(preservation.renderedCells).toEqual(preservation.originalCells)
      expect(preservation.headingCount).toBeGreaterThan(0)
      await expect(body.locator('img')).toHaveAttribute('src', /\/api\/cms-assets\//)
      await body.locator('img').scrollIntoViewIfNeeded()
      await expect
        .poll(() =>
          body.locator('img').evaluate((image) => (image as HTMLImageElement).naturalWidth)
        )
        .toBeGreaterThan(0)
      const metrics = await body.evaluate((element) => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        tableCells: element.querySelectorAll('table td').length,
        imageWidth: (element.querySelector('img') as HTMLImageElement).naturalWidth,
      }))
      expect(metrics.overflow).toBeLessThanOrEqual(0)
      expect(metrics.tableCells).toBe(preservation.originalCells.length)
      expect(metrics.imageWidth).toBeGreaterThan(0)
      await page.screenshot({
        path: `${artifactDirectory}/article-live-${width}.png`,
        fullPage: true,
      })
    })
  }

  for (const locale of ['zh', 'en'] as const) {
    for (const width of [1440, 390, 360]) {
      test(`${locale} semantic body is readable at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        const prefix = locale === 'en' ? '/en' : ''
        const response = await page.goto(`${fixture.app.url}${prefix}/news/english-news-live`)
        expect(response?.status()).toBe(200)
        const body = page.locator('[itemprop="articleBody"]')
        await expect(body).toBeVisible()
        await expect(body.locator('h1')).toHaveText(
          locale === 'en' ? 'Returns二次销售的价值账' : '退货二次销售的价值账'
        )
        await expect(body.locator('h3')).toHaveText('质检与二次上架')
        await expect(body).toContainText(
          'https://56xyy.com/contact/returns-refurbishment-resale-value-with-a-deliberately-long-slug-for-mobile-wrapping'
        )
        await expect(body.locator('h1')).toHaveCount(1)
        await expect(body.locator('h2')).toHaveCount(1)
        await expect(body.locator('h3')).toHaveCount(1)
        await expect(body.locator('h4')).toHaveCount(1)
        await expect(body.locator('h5')).toHaveCount(1)
        await expect(body.locator('h6')).toHaveCount(1)
        await expect(body.locator('ul ul li')).toHaveCount(2)
        await expect(body.locator('ol > li')).toHaveCount(3)
        await expect(body.locator('a')).toHaveCount(2)
        for (const link of await body.locator('a').all()) {
          await expect(link).toHaveAttribute('href', '/contact')
          await expect(link).toHaveCSS('text-decoration-line', 'underline')
        }
        await expect(body.locator('strong')).toHaveCSS('font-weight', /^(700|[7-9]00)$/)
        await expect(body.locator('em')).toHaveCSS('font-style', 'italic')
        await expect(body.locator('blockquote')).toBeVisible()
        await expect(body.locator('pre code')).toContainText('returnInventory.relist')

        const metrics = await body.evaluate((element) => {
          const h2 = element.querySelector('h2')!
          const p = element.querySelector('p')!
          const list = element.querySelector('ul')!
          const quote = element.querySelector('blockquote')!
          const h2Style = getComputedStyle(h2)
          const pStyle = getComputedStyle(p)
          const listStyle = getComputedStyle(list)
          const quoteStyle = getComputedStyle(quote)
          const headingSizes = Array.from(element.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
            (heading) => ({
              size: parseFloat(getComputedStyle(heading).fontSize),
              weight: Number(getComputedStyle(heading).fontWeight),
            })
          )
          return {
            overflow: document.documentElement.scrollWidth - innerWidth,
            h2FontSize: parseFloat(h2Style.fontSize),
            h2Weight: Number(h2Style.fontWeight),
            h2MarginBottom: parseFloat(h2Style.marginBottom),
            pFontSize: parseFloat(pStyle.fontSize),
            pLineHeight: parseFloat(pStyle.lineHeight),
            pMarginBottom: parseFloat(pStyle.marginBottom),
            listStyleType: listStyle.listStyleType,
            listPaddingLeft: parseFloat(listStyle.paddingLeft),
            orderedListStyle: getComputedStyle(element.querySelector('ol')!).listStyleType,
            quoteBorderLeft: parseFloat(quoteStyle.borderLeftWidth),
            quoteMarginTop: parseFloat(quoteStyle.marginTop),
            nestedListStyle: getComputedStyle(element.querySelector('ul ul')!).listStyleType,
            nestedListPaddingLeft: parseFloat(
              getComputedStyle(element.querySelector('ul ul')!).paddingLeft
            ),
            preOverflowX: getComputedStyle(element.querySelector('pre')!).overflowX,
            headingSizes,
          }
        })
        expect(metrics.overflow).toBeLessThanOrEqual(0)
        expect(metrics.h2FontSize).toBeGreaterThan(metrics.pFontSize)
        expect(metrics.h2Weight).toBeGreaterThanOrEqual(700)
        expect(metrics.headingSizes).toHaveLength(6)
        for (const heading of metrics.headingSizes)
          expect(heading.weight).toBeGreaterThanOrEqual(700)
        expect(metrics.headingSizes[0].size).toBeGreaterThan(metrics.headingSizes[1].size)
        expect(metrics.headingSizes[1].size).toBeGreaterThan(metrics.headingSizes[2].size)
        expect(metrics.h2MarginBottom).toBeGreaterThan(0)
        expect(metrics.pLineHeight).toBeGreaterThan(24)
        expect(metrics.pMarginBottom).toBeGreaterThan(0)
        expect(metrics.listStyleType).toBe('disc')
        expect(metrics.listPaddingLeft).toBeGreaterThan(0)
        expect(metrics.orderedListStyle).toBe('decimal')
        expect(metrics.quoteBorderLeft).toBeGreaterThanOrEqual(3)
        expect(metrics.quoteMarginTop).toBeGreaterThan(0)
        expect(metrics.nestedListStyle).toBe('circle')
        expect(metrics.nestedListPaddingLeft).toBeGreaterThan(0)
        expect(metrics.preOverflowX).toBe('auto')
        await page.screenshot({
          path: `${artifactDirectory}/news-${locale}-${width}.png`,
          fullPage: true,
        })
      })
    }
  }
})
