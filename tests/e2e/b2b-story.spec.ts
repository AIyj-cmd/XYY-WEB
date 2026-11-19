import { expect, test } from '@playwright/test'

const routes = [
  {
    path: '/b2b-mendian-cangpei',
    title: 'B2B门店仓配',
    cartons: /整箱发货或拆零分拣/,
    reported: /发货准确率.*运输与到店时间按线路和项目方案确认/,
    delivery: /到店时间以双方确认的线路和交付方案为准/,
    regional: '/huadong-xiefu-yuncang',
  },
  {
    path: '/en/retail-distribution',
    title: 'B2B retail distribution',
    cartons: /full cartons or split-case picking/,
    reported:
      /Reported dispatch accuracy.*Transit and store arrival times are confirmed by route and project/,
    delivery: /Actual store arrival follows the agreed route and delivery plan/,
    regional: '/en/east-china-fulfillment',
  },
]

for (const entry of routes) {
  test(`B2B story explains packing, delivery and scope at ${entry.path}`, async ({ page }) => {
    await page.goto(entry.path)
    await expect(page.locator('.b2b-hero h1')).toHaveText(entry.title)
    await expect(page.locator('.b2b-distribution__objects')).toContainText(entry.cartons)
    await expect(page.locator('.b2b-distribution__accuracy')).toContainText(entry.reported)
    await expect(page.locator('.b2b-transport')).toContainText(entry.delivery)
    await expect(page.locator('.b2b-preparation__list li')).toHaveCount(4)
    await expect(page.locator('.b2b-editorial__list article')).toHaveCount(3)
    await expect(page.locator(`.b2b-editorial a[href="${entry.regional}"]`)).toHaveCount(1)
    if (entry.path.startsWith('/en/')) {
      await expect(page.locator('main')).not.toContainText(/\p{Script=Han}/u)
      await expect(page.locator('.b2b-distribution__proof')).toContainText('Store allocation')
    }
  })

  test(`B2B story plays five distinct animations at ${entry.path}`, async ({ page }) => {
    await page.goto(entry.path)
    const scenes = [
      ['allocation', 'img', 'b2b-carton-reveal'],
      ['delivery', 'img', 'b2b-dispatch-zoom'],
      ['inventory', 'div', 'b2b-inventory-connect', '::before'],
      ['preparation', 'li', 'b2b-checklist-turn'],
      ['handoff', 'article', 'b2b-receiving-slide'],
    ]
    for (const [name, selector, animation, pseudo] of scenes) {
      const target = page.locator(`[data-b2b-scene="${name}"] ${selector}`).first()
      await target.scrollIntoViewIfNeeded()
      await expect
        .poll(() => target.evaluate((el, part) => getComputedStyle(el, part).animationName, pseudo))
        .toBe(animation)
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('[data-b2b-playing]')).toHaveCount(0)
    await expect(page.locator('.apparel-panorama__film')).toHaveCSS('animation-name', 'none')
    await expect(page.locator('.b2b-hero video')).toHaveJSProperty('paused', true)
  })
}
