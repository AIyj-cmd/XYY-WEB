import { expect, test } from '@playwright/test'
import { englishClaim } from '@/i18n/claims'
import { CLAIM_TEXT } from '@/lib/claims'

const routes = [
  {
    path: '/zhibo-cangpei',
    title: '直播电商仓配',
    prefix: '',
    peak: /实际单仓单日运营峰值.*单场可承接量按场次评估/,
    inventoryScope: /衡量仓内库存准确率.*接口同步时效按项目联调确认/,
    collection: /当日揽收.*合同约定/,
    returns: new RegExp(
      `符合重新销售条件.*服务约定.*${CLAIM_TEXT.returnTurnaround}内完成质检与二次上架`
    ),
  },
  {
    path: '/en/livestream-fulfillment',
    title: 'Livestream fulfilment',
    prefix: '/en',
    peak: /Reported daily peak at one warehouse.*individual session is assessed separately/,
    inventoryScope: /measures warehouse inventory accuracy.*Interface timing is confirmed/,
    collection: /Same-day collection, subject to the contract/,
    returns: new RegExp(
      `Under the service agreement, eligible items.*within ${englishClaim('returnTurnaround', 'service:zhibo-cangpei')}`
    ),
  },
]

for (const entry of routes) {
  test(`live story separates operational scope and links to reviewed cases at ${entry.path}`, async ({
    page,
  }) => {
    await page.goto(entry.path)
    await expect(page.locator('.live-hero h1')).toHaveText(entry.title)
    await expect(page.locator('[data-live-stage-panel]').first()).toContainText(entry.peak)
    await page.locator('.live-stages [role="tab"]').last().click()
    await expect(page.locator('[data-live-stage-panel]').last()).toContainText(entry.collection)
    await expect(page.locator('.live-sync__inventory')).toContainText(entry.inventoryScope)
    await expect(page.locator('.live-returns [data-redesign-feature]').first()).toContainText(
      entry.returns
    )
    const cases = page.locator('.live-cases')
    for (const name of ['xingmian', 'romi-studio']) {
      await expect(cases.locator(`a[href="${entry.prefix}/cases/${name}"]`)).toHaveCount(1)
    }
    if (entry.prefix) {
      await expect(page.locator('main')).not.toContainText(/\p{Script=Han}/u)
    }
  })

  test(`live story plays six distinct animations at ${entry.path}`, async ({ page }) => {
    await page.goto(entry.path)
    const scenes = [
      ['stages', 'figure img', 'live-stage-curtain'],
      ['sync', 'article', 'live-inventory-pass', '::before'],
      ['returns', 'img', 'live-inspection-pullback'],
      ['brands', 'article', 'live-brand-stack'],
      ['planning', 'li', 'live-checklist-slide'],
      ['examples', 'img', 'live-case-crop'],
    ]
    for (const [scene, selector, animation, pseudo] of scenes) {
      const target = page.locator(`[data-live-scene="${scene}"] ${selector}:visible`).first()
      await target.scrollIntoViewIfNeeded()
      await expect
        .poll(() => target.evaluate((el, part) => getComputedStyle(el, part).animationName, pseudo))
        .toBe(animation)
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('[data-live-playing]')).toHaveCount(0)
    await expect(page.locator('.apparel-panorama__film')).toHaveCSS('animation-name', 'none')
    await expect(page.locator('.live-hero video')).toHaveJSProperty('paused', true)
  })
}
