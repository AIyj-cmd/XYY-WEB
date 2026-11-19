import { expect, test } from '@playwright/test'

const routes = [
  {
    path: '/product',
    headings: ['入库核对', '出库复核', '异常跟进'],
    pickup: /符合揽收条件.*当日推单、当日揽收.*双方合同约定/,
  },
  {
    path: '/en/services',
    headings: ['Receiving checks', 'Dispatch verification', 'Exception follow-up'],
    pickup: /collected the same day.*agreed contract.*eligible outbound orders/,
  },
]

for (const route of routes) {
  test(`product assurance content and media fit across viewports at ${route.path}`, async ({
    page,
  }) => {
    test.setTimeout(45_000)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(route.path, { waitUntil: 'domcontentloaded' })
      const section = page.locator('#assurance')
      await expect(section.locator('.assurance-checkpoints h3')).toHaveText(route.headings)
      await expect(section.locator('.assurance-facts__pickup')).toContainText(route.pickup)
      const photo = section.locator('.assurance-photo img')
      await photo.scrollIntoViewIfNeeded()
      await expect(photo).toHaveCSS('animation-name', 'none')
      const geometry = await section.evaluate(async (root) => {
        const photo = root.querySelector('img')!
        await photo.decode()
        await document.fonts.ready
        const range = document.createRange()
        const outside = [...root.querySelectorAll('h2, h3, p, dt, dd, figcaption')].filter((el) => {
          const box = el.getBoundingClientRect()
          range.selectNodeContents(el)
          return Array.from(range.getClientRects()).some(
            (rect) =>
              rect.left < box.left - 0.5 ||
              rect.right > box.right + 0.5 ||
              rect.left < -0.5 ||
              rect.right > innerWidth + 0.5
          )
        })
        return {
          width: photo.naturalWidth,
          height: photo.naturalHeight,
          outside: outside.map((el) => el.textContent),
        }
      })
      expect(geometry).toEqual({ width: 1599, height: 1026, outside: [] })
    }
  })
}

test('product assurance animation enters from the nested video scroller', async ({ page }) => {
  await page.goto('/product', { waitUntil: 'domcontentloaded' })
  const section = page.locator('#assurance')
  const photo = section.locator('.assurance-photo img')
  await photo.scrollIntoViewIfNeeded()
  await expect(section).toHaveAttribute('data-assurance-entered', '')
  await expect(photo).toHaveCSS('animation-name', 'assurance-photo-reveal')
  await expect(section.locator('.assurance-checkpoints article').first()).toHaveCSS(
    'animation-name',
    'assurance-checkpoint-in'
  )
})
