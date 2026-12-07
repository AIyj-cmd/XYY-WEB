import { expect, test } from '@playwright/test'
import { englishClaim } from '@/i18n/claims'
import { CLAIM_TEXT } from '@/lib/claims'

const routes = [
  {
    path: '/huadong-xiefu-yuncang',
    h1: '华东鞋服云仓',
    returns: new RegExp(`符合重新销售条件.*${CLAIM_TEXT.returnTurnaround}内完成质检与二次上架`),
    timing: /参考次日达.*实际到达时间/,
    contract: /当日揽收，具体以合同约定为准/,
    fees: /接口实施和定制费用按方案确认/,
    south: '/huanan-xiefu-yuncang',
  },
  {
    path: '/en/east-china-fulfillment',
    h1: 'East China warehouse & apparel fulfillment',
    returns: new RegExp(
      `suitable for resale.*within ${englishClaim('returnTurnaround', 'service:huadong-xiefu-yuncang')} under the service agreement`
    ),
    timing: /Next-day delivery may be available.*Actual arrival/,
    contract: /Same-day collection, subject to the contract/,
    fees: /Interface implementation and customisation follow the agreed plan/,
    south: '/en/south-china-fulfillment',
  },
]

for (const entry of routes) {
  test(`east story shows specific services and timing at ${entry.path}`, async ({ page }) => {
    await page.goto(entry.path)
    await expect(page.locator('.east-hero h1')).toHaveText(entry.h1)
    await expect(page.locator('.east-warehouses address')).toHaveCount(3)
    await expect(page.locator('.east-business__service').last()).toContainText(entry.returns)
    const timings = page.locator('.east-service-info__grid article').first()
    await expect(timings.locator('dl')).toContainText(entry.contract)
    await expect(timings.locator(':scope > p')).toContainText(entry.timing)
    await expect(page.locator('.east-service-info__grid article').last()).toContainText(entry.fees)
    await expect(page.locator(`.east-collaboration a[href="${entry.south}"]`)).toHaveCount(1)
    await expect(page.locator('.east-editorial article')).toHaveCount(3)
    if (entry.path.startsWith('/en/')) {
      await expect(page.locator('main')).not.toContainText(/\p{Script=Han}/u)
    }
  })

  test(`east story uses five distinct animations at ${entry.path}`, async ({ page }) => {
    await page.goto(entry.path)
    const scenes = [
      ['directory', 'img', 'east-diagonal-reveal'],
      ['services', 'img', 'east-photo-zoom-out'],
      ['inventory', 'article', 'east-stock-sweep', '::before'],
      ['arrangements', 'article', 'east-paper-drop'],
      ['plan', 'article', 'east-plan-slide'],
    ]
    for (const [name, selector, animation, pseudo] of scenes) {
      const target = page.locator(`[data-east-scene="${name}"] ${selector}`).first()
      await target.scrollIntoViewIfNeeded()
      await expect
        .poll(() => target.evaluate((el, part) => getComputedStyle(el, part).animationName, pseudo))
        .toBe(animation)
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('[data-east-playing]')).toHaveCount(0)
    await expect(page.locator('.apparel-panorama__film')).toHaveCSS('animation-name', 'none')
    await expect(page.locator('.east-hero video')).toHaveJSProperty('paused', true)
  })
}
