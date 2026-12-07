import { expect, test } from '@playwright/test'

test('return inspection redesign keeps its records, routing, and source content readable', async ({
  page,
}, testInfo) => {
  const viewport =
    testInfo.project.name === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  await page.setViewportSize(viewport)
  await page.goto('/tuihuo-zhijian')

  await expect(page.locator('.returns-page')).toHaveCount(1)
  await expect(page.locator('h1')).toHaveText('服装退货质检与二次上架服务')
  await expect(page.getByText('退回来的商品，下一步有依据', { exact: true })).toBeVisible()
  const h1Bounds = await page.locator('h1').evaluate((heading) => {
    const textNodes: Text[] = []
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode as Text
      if (node.textContent?.trim()) textNodes.push(node)
    }
    return textNodes.flatMap((node) => {
      const range = document.createRange()
      range.selectNodeContents(node)
      return Array.from(range.getClientRects()).map(({ left, right, top, bottom }) => ({
        left,
        right,
        top,
        bottom,
      }))
    })
  })
  expect(h1Bounds, `${viewport.width}px H1 should have visible text`).not.toEqual([])
  for (const rect of h1Bounds) {
    expect(rect.left, `${viewport.width}px H1 left bound`).toBeGreaterThanOrEqual(-0.5)
    expect(rect.right, `${viewport.width}px H1 right bound`).toBeLessThanOrEqual(
      viewport.width + 0.5
    )
  }
  const hero = page.locator('.apparel-panorama')
  const video = hero.locator('video')
  await expect(video.locator('source')).toHaveAttribute('src', /\/tuihuo-zhijian\.mp4$/)
  await expect(video).toHaveAttribute('autoplay', '')
  await expect(video).toHaveAttribute('muted', '')
  await expect(video).toHaveAttribute('playsinline', '')
  await expect(video).not.toHaveAttribute('controls')
  const playback = hero.getByRole('button', { name: /播放视频|暂停视频/ })
  await expect(playback).toHaveText('暂停视频')
  await playback.click()
  await expect(playback).toHaveText('播放视频')
  await expect(hero.getByRole('link', { name: '查看分级处置' })).toHaveAttribute(
    'href',
    '#returns-grade-heading'
  )
  await expect(page.getByLabel('质检记录字段示意').locator('article')).toHaveCount(5)
  await expect(page.locator('.returns-grades__table [role="listitem"]')).toHaveCount(4)
  await expect(page.locator('[data-redesign-feature]')).toHaveCount(6)
  await expect(page.getByRole('link', { name: '查看合作案例' })).toHaveAttribute('href', '/cases')
  await expect(page.getByRole('link', { name: '查看全部仓配服务' })).toHaveAttribute(
    'href',
    '/product'
  )
  const repairLink = page.getByRole('link', { name: /流转修复车间/ })
  if (testInfo.project.name === 'mobile') await repairLink.tap()
  else await repairLink.click()
  await expect(page).toHaveURL(/\/houzheng-xiufu$/)

  await page.goto('/tuihuo-zhijian')
  await expect(page.locator('[data-redesign-faq]')).toHaveCount(5)
  const firstFaq = page.locator('.footwear-faq details').first()
  await firstFaq.locator('summary').click()
  await expect(firstFaq).toHaveAttribute('open', '')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    viewport.width
  )
})

test.describe('return inspection without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('keeps grades, all feature descriptions, and FAQ readable', async ({ page }) => {
    await page.goto('/tuihuo-zhijian')
    await expect(page.locator('.returns-grades__table [role="listitem"]')).toHaveCount(4)
    await expect(page.locator('.returns-checks [data-feature-title]')).toHaveCount(3)
    await expect(page.locator('.apparel-panorama__proof > div')).toHaveCount(4)
    await expect(page.locator('.apparel-panorama video')).toHaveAttribute('controls', '')
    const faq = page.locator('.footwear-faq details')
    await expect(faq).toHaveCount(5)
    await faq.first().locator('summary').press('Enter')
    await expect(faq.first()).toHaveAttribute('open', '')
  })
})

for (const path of ['/tuihuo-zhijian', '/en/returns-inspection']) {
  test(`plays distinct return inspection animations and respects reduced motion at ${path}`, async ({
    page,
  }) => {
    await page.goto(path)
    const animations = [
      ['unpack', 'img', 'inspection-unpack'],
      ['grading', 'article strong', 'inspection-route'],
      ['checks', 'img', 'inspection-aperture'],
      ['evidence', 'img', 'inspection-pullback'],
      ['intake', 'h3', 'inspection-intake'],
      ['exceptions', 'article', 'inspection-handoff'],
    ]
    for (const [chapter, selector, animation] of animations) {
      const target = page.locator(`[data-inspection-motion="${chapter}"]`)
      await target.locator(selector).first().scrollIntoViewIfNeeded()
      await expect(target.locator(selector).first()).toHaveCSS('animation-name', animation)
    }

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('[data-inspection-playing]')).toHaveCount(0)
    await expect(page.locator('.apparel-panorama__film')).toHaveCSS('animation-name', 'none')
    await expect(page.locator('.apparel-panorama video')).toHaveJSProperty('paused', true)
  })
}

test('English return statistics keep values and labels readable without overlap', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/en/returns-inspection')

  const rows = page.locator('.apparel-panorama__proof > div')
  await expect(rows).toHaveCount(4)
  const layout = await rows.evaluateAll((items) =>
    items.map((item) => {
      const [label, value] = Array.from(item.children)
      const valueBox = value.getBoundingClientRect()
      const labelBox = label.getBoundingClientRect()
      return { labelBottom: labelBox.bottom, valueTop: valueBox.top, labelWidth: labelBox.width }
    })
  )
  for (const { labelBottom, valueTop, labelWidth } of layout) {
    expect(valueTop).toBeGreaterThanOrEqual(labelBottom)
    expect(labelWidth).toBeGreaterThan(150)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440)
})

test.describe('English returns inspection without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('keeps the shared content, FAQs and English service links', async ({ page }) => {
    await page.goto('/en/returns-inspection')
    await expect(page.locator('.apparel-panorama video')).toHaveAttribute('controls', '')
    await expect(page.locator('.apparel-panorama video')).toHaveAccessibleName(
      'Returns inspection at a XINYIYUAN warehouse'
    )
    await expect(page.locator('[data-inspection-motion]')).toHaveCount(6)
    await expect(page.locator('[data-redesign-feature]')).toHaveCount(6)
    await expect(page.locator('.inspection-story img[alt]')).toHaveCount(4)
    await expect(page.locator('main')).not.toContainText(/\p{Script=Han}/u)
    await expect(page.locator('.returns-grades a')).toHaveAttribute('href', '/en/garment-care')
    await expect(
      page.locator('.inspection-followup').getByRole('link', {
        name: 'livestream commerce fulfilment',
        exact: true,
      })
    ).toHaveAttribute('href', '/en/livestream-fulfillment')
    await expect(
      page.locator('.inspection-followup').getByRole('link', {
        name: 'warehouse loss calculator',
        exact: true,
      })
    ).toHaveAttribute('href', '/en/tools/loss-calculator')
    await expect(
      page.getByRole('link', { name: 'Read the original report in Chinese' })
    ).toHaveAttribute('href', 'https://www.gzgjjt.cn/1777.html')
    const faq = page.locator('.footwear-faq details')
    await expect(faq).toHaveCount(5)
    await faq.first().locator('summary').press('Enter')
    await expect(faq.first()).toHaveAttribute('open', '')
    await expect(page.locator('.returns-contact .conversion-cta__action')).toHaveAttribute(
      'href',
      /^\/en\/contact\?/
    )
  })
})
