import { expect, test } from '@playwright/test'

const scenes = [
  ['metrics', 'strong', 'apparel-metric-roll'],
  ['materials', 'img', 'apparel-textile-curtain'],
  ['workroom', 'article:not([hidden]) img', 'apparel-workroom-hinge'],
  ['channel-route', 'dt', 'apparel-route-attach'],
  ['dispatch', 'img', 'apparel-dispatch-focus'],
  ['returns', 'img', 'apparel-returns-shutter'],
  ['case', 'img', 'apparel-case-print'],
  ['fieldnote', '', 'apparel-fieldnote-unfold'],
] as const

for (const [path, orders] of [
  ['/xiefu-yuncang', '订单作业'],
  ['/en/apparel-fulfillment', 'Order handling'],
] as const) {
  test(`footwear scenes have distinct animations and settle at ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(path)

    const film = page.locator('.apparel-panorama__film')
    await expect(film).toHaveCSS('animation-name', 'apparel-film-open')

    const names = new Set(['apparel-film-open'])
    for (const [key, subject, motion] of scenes) {
      const scene = page.locator(`[data-apparel-scene="${key}"]`).first()
      await scene.evaluate((element) => element.scrollIntoView({ block: 'center' }))
      await expect(scene).toHaveAttribute('data-apparel-motion', 'play')
      const animated = subject ? scene.locator(subject).first() : scene
      await expect(animated).toHaveCSS('animation-name', motion)
      names.add(await animated.evaluate((element) => getComputedStyle(element).animationName))
    }
    expect(names.size).toBe(scenes.length + 1)

    const route = page.locator('[data-apparel-scene="channel-route"]').first()
    expect(
      await route.evaluate((element) => getComputedStyle(element, '::before').animationName)
    ).toBe('apparel-route-draw')

    await page.getByRole('tab', { name: orders }).click()
    const activeImage = page.locator('#footwear-stage-orders img')
    await expect(activeImage).toHaveCSS('animation-name', 'apparel-workroom-hinge')
    await expect(activeImage).toBeVisible()
    await expect(
      page.locator('.footwear-faq [data-apparel-motion], .footwear-cta [data-apparel-motion]')
    ).toHaveCount(0)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('[data-apparel-motion]')).toHaveCount(0)
    await expect(film).toHaveCSS('animation-name', 'none')
    await expect(activeImage).toHaveCSS('animation-name', 'none')
    await expect(activeImage).toBeVisible()
    await expect(page.locator('.apparel-returns h2')).toBeVisible()
  })
}
