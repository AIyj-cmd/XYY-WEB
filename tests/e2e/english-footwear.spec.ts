import { expect, test } from '@playwright/test'

const path = '/en/apparel-fulfillment'
const internalPaths = [
  '/en/services',
  '/en/south-china-fulfillment',
  '/en/east-china-fulfillment',
  '/en/returns-inspection',
  '/en/garment-care',
  '/en/cases/ur',
  '/en/cases/inman',
  '/en/supply-chain-whitepapers#issues',
]

test.describe('English apparel story without scripts', () => {
  test.use({ javaScriptEnabled: false })

  test('uses the shared redesign with English copy and English destinations', async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute('lang', /^en/)
    const story = page.locator('.apparel-body')
    await expect(story.getByRole('heading', { level: 1 })).toHaveText('Apparel fulfilment')
    await expect(story.locator('.apparel-story > section')).toHaveCount(7)
    await expect(story.locator('.apparel-fieldnotes__checklist > li')).toHaveCount(4)
    await expect(story.locator('[data-footwear-panel]:visible')).toHaveCount(3)
    await expect(story.locator('video')).toHaveAttribute('controls', '')
    await expect(story).not.toContainText(/[\u3400-\u9fff]/u)

    const labels = await story
      .locator('[alt],[aria-label]')
      .evaluateAll((nodes) =>
        nodes.map((node) => [node.getAttribute('alt'), node.getAttribute('aria-label')].join(''))
      )
    expect(labels.join(' ')).not.toMatch(/[\u3400-\u9fff]/u)

    for (const href of internalPaths) {
      await expect(story.locator(`a[href="${href}"]`).first()).toBeVisible()
    }
    await expect(story.getByRole('link', { name: 'Discuss a plan' })).toHaveAttribute(
      'href',
      /^\/en\/contact\?from=%2Fen%2Fapparel-fulfillment&entry=hero#contact-form$/
    )
    await expect(page.locator('.footwear-cta a[href*="entry=bottom"]')).toHaveAttribute(
      'href',
      /^\/en\/contact\?from=%2Fen%2Fapparel-fulfillment&entry=bottom#contact-form$/
    )
    await expect(page.locator('.footwear-faq details')).toHaveCount(5)
  })
})

test('English apparel video controls update in English', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(path)
  await page.getByRole('button', { name: 'Play video' }).click()
  await page.getByRole('button', { name: 'Pause video' }).click()
  await expect(page.getByRole('button', { name: 'Play video' })).toBeVisible()
})
