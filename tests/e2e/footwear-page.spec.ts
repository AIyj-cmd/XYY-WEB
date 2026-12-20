import { expect, test } from '@playwright/test'

const knownFeatures = [
  '全渠道一盘货',
  'RFID智能识别',
  '弹性产能机制',
  '深度定制WMS',
  '精细库存管控',
  '全程监控追溯',
]
const viewports = [1440, 961, 960, 768, 390, 360, 320]

test('footwear redesign keeps the service content, metadata and bottom sections', async ({
  page,
}) => {
  await page.goto('/xiefu-yuncang')
  await expect(page.locator('.footwear-page')).toHaveCount(1)
  await expect(page.locator('.apparel-body > section').first()).toHaveClass(/footwear-hero/)
  for (const name of ['goods', 'network', 'fulfillment', 'assurance', 'returns']) {
    await expect(page.locator(`[aria-labelledby="footwear-${name}-heading"]`)).toBeVisible()
  }
  await expect(page.locator('.footwear-page > .footwear-faq')).toHaveCount(1)
  await expect(page.locator('.footwear-page > .footwear-cta')).toHaveCount(1)
  for (const id of [
    'footwear-womenswear-heading',
    'footwear-dropshipping-heading',
    'footwear-planning-heading',
    'footwear-operations-heading',
  ]) {
    await expect(page.locator(`#${id}`)).toBeVisible()
  }
  for (const title of knownFeatures) {
    await expect(page.getByRole('heading', { name: title, exact: true })).toHaveCount(1)
  }
  await expect(page.locator('.footwear-faq details')).toHaveCount(8)
  await expect(
    page.getByText(
      '适合需要管理款色码、库存和多渠道订单的鞋服品牌。具体仓配安排、费用和服务范围按项目确认。',
      { exact: true }
    )
  ).toHaveCount(1)
  const returns = page.locator('[aria-labelledby="footwear-returns-heading"]')
  await expect(returns.getByRole('link', { name: '退货质检' })).toHaveAttribute(
    'href',
    '/tuihuo-zhijian'
  )
  await expect(returns.getByRole('link', { name: '商品整理与修复' })).toHaveAttribute(
    'href',
    '/houzheng-xiufu'
  )
  for (const entry of ['hero', 'bottom']) {
    await expect(
      page.locator(`a[href="/contact?from=%2Fxiefu-yuncang&entry=${entry}#contact-form"]`)
    ).toHaveCount(1)
  }
  await expect(
    page.locator('[aria-labelledby="footwear-womenswear-heading"] a[href="/tuihuo-zhijian"]')
  ).toHaveCount(1)

  const metadata = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) => scripts.map((x) => JSON.parse(x.textContent ?? '{}')))
  const service = metadata.find((x) => x['@type'] === 'Service')
  const faq = metadata.find((x) => x['@type'] === 'FAQPage')
  expect(await page.title()).toBe('鞋服云仓｜全渠道一盘货与款色码仓配｜新亦源')
  expect(service?.name).toBe(await page.locator('.footwear-hero__service').textContent())
  expect(service?.description).toBe(
    await page.locator('meta[name="description"]').getAttribute('content')
  )
  expect(faq?.mainEntity).toHaveLength(8)
  const pairs = await page
    .locator('.footwear-faq details')
    .evaluateAll((details) =>
      details.map((d) => [
        d.querySelector('summary')?.textContent,
        d.querySelector('p')?.textContent,
      ])
    )
  expect(
    faq?.mainEntity.map((x: { name: string; acceptedAnswer: { text: string } }) => [
      x.name,
      x.acceptedAnswer.text,
    ])
  ).toEqual(pairs)

  const videos = page.locator('video')
  await expect(videos).toHaveCount(1)
  await expect(videos.first()).toHaveAttribute('autoplay', '')
  await expect(videos.first()).toHaveAttribute('loop', '')
  await expect(videos.first()).toHaveAttribute('muted', '')
  await expect(videos.first()).toHaveAttribute('playsinline', '')
  await expect(videos.first()).not.toHaveAttribute('controls')
  await expect(videos.first()).toHaveAttribute(
    'poster',
    /service-detail-heroes-clean-20260913\/xiefu-yuncang\.jpg/
  )
})

test('footwear stages remain visible and correctly oriented at tablet, mobile and desktop breakpoints', async ({
  page,
}) => {
  await page.goto('/xiefu-yuncang')
  for (const width of viewports) {
    await page.setViewportSize({ width, height: 900 })
    await page.waitForTimeout(100)
    const state = await page.locator('#footwear-fulfillment [role="tablist"]').evaluate((list) => ({
      orientation: list.getAttribute('aria-orientation'),
      clientWidth: list.clientWidth,
      scrollWidth: list.scrollWidth,
      buttons: [...list.querySelectorAll('button')].map((button) => {
        const rect = button.getBoundingClientRect()
        return { left: rect.left, right: rect.right, width: rect.width, height: rect.height }
      }),
    }))
    expect(state.orientation, `${width}px orientation`).toBe(
      width <= 960 ? 'horizontal' : 'vertical'
    )
    expect(state.scrollWidth, `${width}px tablist overflow`).toBeLessThanOrEqual(
      state.clientWidth + 1
    )
    expect(
      state.buttons.every(
        ({ left, right, width: buttonWidth, height }) =>
          buttonWidth > 0 && height > 0 && left >= -1 && right <= width + 1
      ),
      `${width}px tab visibility`
    ).toBeTruthy()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      `${width}px document overflow`
    ).toBeLessThanOrEqual(width)
  }
})

test('footwear stages support mouse, keyboard, focus and reduced motion boards', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/xiefu-yuncang')
  const tabs = page.locator('#footwear-fulfillment [role="tab"]')
  await tabs.nth(1).click()
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#footwear-stage-orders')).toBeVisible()
  await expect(page.locator('#footwear-stage-orders li')).toHaveCount(2)
  for (const text of [
    '订单下发',
    '多平台实时同步，波次智能拆分。',
    '拣货复核',
    '电子标签引导，RFID防错复核。',
  ]) {
    await expect(page.locator('#footwear-stage-orders')).toContainText(text)
  }
  for (const id of ['inbound', 'orders', 'outbound']) {
    await page.locator(`#footwear-tab-${id}`).click()
    await expect(page.locator(`#footwear-stage-${id}`)).toBeVisible()
    const photo = page.locator(`#footwear-stage-${id} img`)
    await expect(photo).toBeVisible()
    await expect
      .poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0)
  }
  await tabs.nth(1).click()
  await tabs.nth(1).press('ArrowRight')
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true')
  await tabs.nth(2).press('Home')
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true')
  await tabs.nth(0).press('End')
  await expect(tabs.nth(2)).toBeFocused()
  await expect(tabs.nth(2)).toHaveAttribute('tabindex', '0')
  const outline = await tabs.nth(2).evaluate((x) => getComputedStyle(x).outlineStyle)
  expect(outline).toBe('solid')
  await expect(page.locator('#footwear-stage-outbound')).toHaveAttribute('tabindex', '0')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await tabs.nth(0).click()
  await expect(page.locator('#footwear-stage-inbound')).toHaveCSS('animation-name', 'none')
})

test('warehouse video respects reduced motion and has a working playback control', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/xiefu-yuncang')
  const video = page.locator('.footwear-hero__video')
  const play = page.getByRole('button', { name: '播放视频' })
  await expect(play).toBeVisible()
  await expect(video).not.toHaveAttribute('autoplay', '')
  await play.click()
  await expect(page.getByRole('button', { name: '暂停视频' })).toBeVisible()
  await page.getByRole('button', { name: '暂停视频' }).click()
  await expect(play).toBeVisible()
  expect(await video.evaluate((media: HTMLVideoElement) => media.paused)).toBe(true)
})

test.describe('footwear page without scripts', () => {
  test.use({ javaScriptEnabled: false })

  test('keeps all fulfillment stages and FAQ readable', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/xiefu-yuncang')
    await expect(page.locator('#footwear-fulfillment [role="tablist"]')).toBeHidden()
    for (const id of ['inbound', 'orders', 'outbound']) {
      await expect(page.locator(`#footwear-stage-${id}`)).toBeVisible()
    }
    await expect(page.locator('.footwear-faq summary')).toHaveCount(8)
    await expect(page.locator('.apparel-returns a[href="/tuihuo-zhijian"]')).toBeVisible()
    await expect(page.locator('.footwear-hero__video')).toHaveAttribute('controls', '')
  })
})
