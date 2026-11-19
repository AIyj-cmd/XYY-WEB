import { expect, test } from '@playwright/test'

for (const path of ['/houzheng-xiufu', '/en/garment-care']) {
  test(`repair chapters animate independently and support reduced motion at ${path}`, async ({
    page,
  }) => {
    await page.goto(path)
    const scenes = [
      ['directory', 'img', 'repair-diagonal'],
      ['workshop', 'figure:not([hidden]) img', 'repair-shutter'],
      ['process', 'li > p', 'repair-knot'],
      ['verification', 'strong', 'repair-result'],
      ['finishing', 'img', 'repair-detail-focus'],
    ]

    for (const [scene, selector, animation] of scenes) {
      const target = page.locator(`[data-repair-scene="${scene}"] ${selector}`).first()
      await target.scrollIntoViewIfNeeded()
      await expect(target).toHaveCSS('animation-name', animation)
    }

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('[data-repair-playing]')).toHaveCount(0)
    await expect(page.locator('.repair-film .apparel-panorama__film')).toHaveCSS(
      'animation-name',
      'none'
    )
    await expect(page.locator('.repair-film video')).toHaveJSProperty('paused', true)
  })
}

test.describe('English garment care without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('renders the shared redesign with English content and intact FAQs and contact paths', async ({
    page,
  }) => {
    await page.goto('/en/garment-care')
    const content = page.locator('main')
    await expect(content.locator('h1')).toHaveText('Garment care, repair and re-listing')
    await expect(content).not.toContainText(/\p{Script=Han}/u)
    await expect(content.locator('[data-repair-scene]')).toHaveCount(5)
    await expect(content.locator('[data-redesign-feature]')).toHaveCount(6)
    await expect(content.locator('[data-repair-workshop-panel]')).toHaveCount(3)
    await expect(content.locator('[data-repair-workshop-controls]')).toBeHidden()
    await expect(content.locator('.repair-film video')).toHaveAccessibleName(
      'Stitch repair at a XINYIYUAN garment care workstation'
    )
    await expect(content.locator('.repair-film video')).toHaveAttribute('controls', '')
    const faq = content.locator('.footwear-faq details')
    await expect(faq).toHaveCount(5)
    await faq.first().locator('summary').press('Enter')
    await expect(faq.first()).toHaveAttribute('open', '')
    const contacts = content.getByRole('link', { name: 'Assess repair requirements' })
    await expect(contacts.nth(0)).toHaveAttribute(
      'href',
      '/en/contact?from=%2Fen%2Fgarment-care&entry=hero#contact-form'
    )
    await expect(contacts.nth(1)).toHaveAttribute(
      'href',
      '/en/contact?from=%2Fen%2Fgarment-care&entry=bottom#contact-form'
    )
    await expect(content.getByRole('link', { name: 'Explore returns inspection' })).toHaveAttribute(
      'href',
      '/en/returns-inspection'
    )
  })
})
