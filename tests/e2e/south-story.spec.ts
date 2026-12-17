import { expect, test } from '@playwright/test'

const pages = [
  {
    path: '/huanan-xiefu-yuncang',
    switchPath: '/en/south-china-fulfillment',
    unpublished: '暂不公布',
    pickup: /以双方合同约定为准/,
    delivery: /最快4小时.*收货地址.*线路/,
    returns: '/tuihuo-zhijian',
    apparel: '/xiefu-yuncang',
  },
  {
    path: '/en/south-china-fulfillment',
    switchPath: '/huanan-xiefu-yuncang',
    unpublished: 'Address not published',
    pickup: /subject to the agreed contract/,
    delivery: /as fast as 4 hours.*delivery address, carrier and route/,
    returns: '/en/returns-inspection',
    apparel: '/en/apparel-fulfillment',
  },
]

for (const entry of pages) {
  test(`south network has five distinct motion scenes at ${entry.path}`, async ({ page }) => {
    await page.goto(entry.path)
    const scenes = [
      ['directory', 'img', 'south-directory-unfold'],
      ['fulfilment', 'img', 'south-packing-rise'],
      ['operations', 'article', 'south-operations-settle'],
      ['delivery', 'img', 'south-delivery-turn'],
      ['planning', 'article', 'south-planning-strip'],
    ]
    for (const [name, selector, animation] of scenes) {
      const target = page.locator(`[data-south-scene="${name}"] ${selector}`).first()
      await target.scrollIntoViewIfNeeded()
      await expect(target).toHaveCSS('animation-name', animation)
    }

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('[data-south-playing]')).toHaveCount(0)
    await expect(page.locator('.apparel-panorama__film')).toHaveCSS('animation-name', 'none')
    await expect(page.locator('.south-hero video')).toHaveJSProperty('paused', true)
  })
}

test.describe('south network public content without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  for (const entry of pages) {
    test(`publishes precise network and delivery details at ${entry.path}`, async ({ page }) => {
      await page.goto(entry.path)
      const story = page.locator('.south-story')
      await expect(story.locator('.south-warehouse-city')).toHaveCount(4)
      await expect(story.locator('.south-warehouse-city li')).toHaveCount(9)
      await expect(story.getByText(entry.unpublished, { exact: true })).toHaveCount(1)
      const timings = story.locator('.south-reference__timing > div')
      await expect(timings).toHaveCount(2)
      await expect(timings.first()).toContainText(entry.pickup)
      await expect(timings.first()).not.toContainText(/4小时|4 hours/)
      await expect(timings.last()).toContainText(entry.delivery)
      await expect(story.locator(`a[href="${entry.returns}"]`)).toHaveCount(1)
      await expect(story.locator(`a[href="${entry.apparel}"]`)).toHaveCount(1)
      await expect(page.locator('.south-hero video')).toHaveAttribute('controls', '')
      await expect(page.locator('main .footwear-faq details')).toHaveCount(5)
      await expect(page.locator(`header a[href="${entry.switchPath}"]`).first()).toBeAttached()
      if (entry.path.startsWith('/en/')) {
        await expect(page.locator('main')).not.toContainText(/\p{Script=Han}/u)
      }
    })
  }
})
