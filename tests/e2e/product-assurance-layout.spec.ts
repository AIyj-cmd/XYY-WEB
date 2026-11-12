import { expect, test } from '@playwright/test'

type Rect = {
  left: number
  right: number
  top: number
  bottom: number
  width: number
  height: number
}
type Metric = {
  article: Rect
  ranges: Array<{ name: string; text: string; element: Rect | null; rects: Rect[] }>
}

const overlaps = (a: Rect, b: Rect) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top

const within = (inner: Rect, outer: Rect) =>
  inner.left >= outer.left - 0.5 &&
  inner.right <= outer.right + 0.5 &&
  inner.top >= outer.top - 5 &&
  inner.bottom <= outer.bottom + 5

test('product assurance metrics keep their complete text inside separate cards', async ({
  page,
}, testInfo) => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
    { width: 360, height: 800 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto('/product')
    const cards = page.locator('.product-video-sequence__assurance-slide .assurance-grid article')
    await expect(cards).toHaveCount(4)
    await cards.first().scrollIntoViewIfNeeded()
    await page.evaluate(() => document.fonts.ready)

    const metrics = (await cards.evaluateAll((articles) =>
      articles.map((article) => {
        const toRect = (rect: DOMRect): Rect => ({
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
        })
        const rangeFor = (name: string, element: Element | null) => {
          const range = document.createRange()
          if (element) range.selectNodeContents(element)
          return {
            name,
            text: element?.textContent?.trim() ?? '',
            element: element ? toRect(element.getBoundingClientRect()) : null,
            rects: Array.from(range.getClientRects()).map(toRect),
          }
        }
        return {
          article: toRect(article.getBoundingClientRect()),
          ranges: [
            rangeFor('value', article.querySelector('strong')),
            rangeFor('label', article.querySelector('h3')),
            rangeFor('note', article.querySelector('p')),
          ],
        }
      })
    )) as Metric[]

    for (const metric of metrics) {
      for (const range of metric.ranges) {
        expect(range.text, `${viewport.width}px ${range.name} text`).not.toBe('')
        expect(range.rects, `${viewport.width}px ${range.name} range`).not.toHaveLength(0)
        for (const rect of range.rects) {
          expect(rect.width, `${viewport.width}px ${range.name} text width`).toBeGreaterThan(0)
          expect(rect.height, `${viewport.width}px ${range.name} text height`).toBeGreaterThan(0)
          expect(
            range.element !== null &&
              within(
                { ...rect, top: range.element.top, bottom: range.element.bottom },
                metric.article
              ),
            `${viewport.width}px ${range.name} stays in card: text=${JSON.stringify(range.text)} element=${JSON.stringify(range.element)} range=${JSON.stringify(rect)} card=${JSON.stringify(metric.article)}`
          ).toBe(true)
        }
      }
    }

    for (let index = 0; index < metrics.length; index += 1) {
      for (let otherIndex = index + 1; otherIndex < metrics.length; otherIndex += 1) {
        const currentRects = metrics[index].ranges.flatMap((range) => range.rects)
        const otherRects = metrics[otherIndex].ranges.flatMap((range) => range.rects)
        expect(
          currentRects.some((rect) => otherRects.some((other) => overlaps(rect, other))),
          `${viewport.width}px metric cards ${index + 1} and ${otherIndex + 1} overlap`
        ).toBe(false)
      }
    }

    await testInfo.attach(`product-assurance-${viewport.width}`, {
      body: await page.locator('#assurance').screenshot(),
      contentType: 'image/png',
    })
  }
})
