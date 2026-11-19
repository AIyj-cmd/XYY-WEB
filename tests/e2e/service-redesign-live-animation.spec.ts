import { expect, test } from '@playwright/test'

test('live stage animation survives a delayed first frame and clears only the current run', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/zhibo-cangpei')

  const tabs = page.locator('.live-stages [role="tab"]')
  const panels = page.locator('.live-stages [data-live-stage-panel]')
  await page.evaluate(() => {
    const panel = document.querySelector<HTMLElement>('[data-live-stage-panel="1"]')
    const tabs = document.querySelectorAll<HTMLButtonElement>('[data-live-stage-tab]')
    if (!panel || tabs.length !== 3) throw new Error('Live stage controls missing')
    panel.addEventListener('animationstart', (event) => {
      document.documentElement.dataset.liveStageAnimation = event.animationName
    })
    tabs[1].click()
    tabs[2].click()
    tabs[1].click()
    const releaseAt = performance.now() + 240
    while (performance.now() < releaseAt) {
      // Intentionally delay the next render past the former hard cleanup timeout.
    }
  })
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(panels.nth(1)).toBeVisible()
  await expect
    .poll(() => page.locator('html').getAttribute('data-live-stage-animation'))
    .toBe('live-stage-switch')
  await expect.poll(() => panels.nth(1).getAttribute('data-live-stage-entering')).toBeNull()

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await tabs.nth(1).click()
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(panels.nth(1)).not.toHaveAttribute('data-live-stage-entering')
})
