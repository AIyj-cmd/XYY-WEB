import { expect, test, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const evidenceDir = process.env.PLAYWRIGHT_ARTIFACTS_DIR ?? 'output/playwright'
mkdirSync(evidenceDir, { recursive: true })

const waitForVideo = async (page: Page) => {
  await page.waitForFunction(() => {
    const video = document.querySelector<HTMLVideoElement>('#hero-bg-video')
    return Boolean(video && video.readyState >= 1)
  })
}

const frameState = async (page: Page) =>
  page.locator('.about-stage__frame').evaluate((frame: HTMLElement) => {
    const rect = frame.getBoundingClientRect()
    return {
      width: rect.width,
      radius: getComputedStyle(frame).borderRadius,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }
  })

test.describe('About video controls and accessibility', () => {
  test('keeps video and company record navigation keyboard-operable', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Interaction runs once in real Chromium')
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/about')
    await waitForVideo(page)

    const video = page.locator('#hero-bg-video')
    await expect
      .poll(() => video.evaluate((item: HTMLVideoElement) => item.readyState))
      .toBeGreaterThanOrEqual(2)
    const playButton = page.locator('#hero-video-btn')
    const muteButton = page.locator('#hero-mute-btn')
    await expect.poll(() => video.evaluate((item: HTMLVideoElement) => item.paused)).toBe(false)

    await playButton.focus()
    await page.keyboard.press('Enter')
    await expect.poll(() => video.evaluate((item: HTMLVideoElement) => item.paused)).toBe(true)
    await expect(playButton).toHaveAttribute('aria-label', '播放视频')
    await page.keyboard.press('Enter')
    await expect.poll(() => video.evaluate((item: HTMLVideoElement) => item.paused)).toBe(false)
    await expect(playButton).toHaveAttribute('aria-label', '暂停视频')

    await muteButton.focus()
    await page.keyboard.press('Enter')
    await expect.poll(() => video.evaluate((item: HTMLVideoElement) => item.muted)).toBe(false)
    await expect(muteButton).toHaveAttribute('aria-label', '静音')
    await page.keyboard.press('Enter')
    await expect.poll(() => video.evaluate((item: HTMLVideoElement) => item.muted)).toBe(true)
    await expect(muteButton).toHaveAttribute('aria-label', '开启声音')

    await page.goto('/about#about-history')
    const history = page.locator('#about-history')
    await expect(history.getByRole('heading', { level: 2 })).toBeInViewport()
    await expect(history.locator('[data-record-controls]')).toHaveCount(0)
    const honors = page.locator('#about-honors')
    const track = honors.locator('[data-record-track]')
    const next = honors.getByRole('button', { name: '向右浏览资质与荣誉' })
    const previous = honors.getByRole('button', { name: '向左浏览资质与荣誉' })
    const position = () => track.evaluate((element) => element.scrollLeft)
    await expect(previous).toHaveAttribute('aria-disabled', 'true')
    await next.focus()
    await page.keyboard.press('Enter')
    await expect.poll(position).toBeGreaterThan(0)
    await expect(previous).toHaveAttribute('aria-disabled', 'false')
    await expect(honors.getByRole('status')).toContainText('第 2')
    await expect(next).toBeFocused()
    await previous.focus()
    await page.keyboard.press('Space')
    await expect.poll(position).toBe(0)

    const footer = page.getByRole('contentinfo')
    await expect(footer).toHaveCount(1)
    await expect(footer).toHaveClass(/site-footer/)
  })

  test('honours reduced-motion changes and keeps the page readable without JavaScript', async ({
    page,
    browser,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Accessibility modes run once in real Chromium')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/about')
    await waitForVideo(page)
    await page.evaluate(() => window.scrollTo(0, 260))
    await expect.poll(() => frameState(page).then((state) => state.radius)).not.toBe('0px')

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(() => frameState(page).then((state) => state.radius)).toBe('0px')
    const reduced = await frameState(page)
    expect(Math.abs(reduced.width - 390)).toBeLessThanOrEqual(1)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.evaluate(() => window.scrollTo(0, 260))
    await expect.poll(() => frameState(page).then((state) => state.radius)).not.toBe('0px')

    const noJsContext = await browser.newContext({
      baseURL: testInfo.project.use.baseURL,
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    })
    const noJsPage = await noJsContext.newPage()
    await noJsPage.goto('/about')
    await expect(noJsPage.locator('main h1')).toHaveCount(1)
    const warehouse = noJsPage.locator('#about-warehouse')
    await expect(warehouse.locator('.company-network__city')).toHaveCount(7)
    await expect(warehouse.getByText('黄埔仓', { exact: true })).toBeVisible()
    await expect(warehouse.getByText('上海青浦汇金仓', { exact: true })).toBeVisible()
    const milestones = noJsPage.locator('#about-history').getByRole('listitem')
    await expect(milestones.first()).toContainText('2011')
    const latest = milestones.last()
    await latest.scrollIntoViewIfNeeded()
    await expect(latest).toContainText('2026')
    const lastPhoto = latest.locator('img')
    await expect
      .poll(() => lastPhoto.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)

    const honors = noJsPage.locator('#about-honors')
    const track = honors.locator('[data-record-track]')
    await expect(honors.locator('details')).toHaveCount(0)
    await expect(honors.locator('[data-record-controls]')).toBeHidden()
    const firstCertificate = track.locator('img').first()
    await firstCertificate.scrollIntoViewIfNeeded()
    await expect
      .poll(() => firstCertificate.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)
    await track.focus()
    await noJsPage.keyboard.press('ArrowRight')
    await expect.poll(() => track.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
    const noJsFooter = noJsPage.getByRole('contentinfo')
    await expect(noJsFooter).toHaveCount(1)
    await expect(noJsFooter).toHaveClass(/site-footer/)
    const noJsOverflow = await noJsPage.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    )
    expect(noJsOverflow).toBeLessThanOrEqual(0)
    await noJsPage.screenshot({ path: `${evidenceDir}/zh-no-js-390.png` })
    await noJsContext.close()
  })
})
