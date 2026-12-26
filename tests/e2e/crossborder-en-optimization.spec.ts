import { expect, test } from '@playwright/test'

test.describe('English cross-border fulfillment landing optimizations', () => {
  test('renders US English China-based positioning, hides banner & 400 hotline, and exposes overseas channels', async ({
    page,
  }, testInfo) => {
    const viewport =
      testInfo.project.name === 'mobile'
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 }
    await page.setViewportSize(viewport)

    await page.goto('/en/cross-border-fulfillment')

    await expect(page.locator('#language-suggestion')).toHaveCount(0)
    await expect(page.locator('h1')).toHaveText('China-Based Apparel Fulfillment & Export Prep')

    const bodyText = await page.locator('body').innerText()
    expect(bodyText).not.toMatch(/\b(fulfilment|relabelling|labelling|enquiries)\b/i)
    expect(bodyText).not.toMatch(/\bdomestic\b/i)
    expect(bodyText).not.toContain('400-6865-156')
    expect(bodyText).not.toContain('Prefer English?')
    expect(bodyText).toContain('Shopify, TikTok Shop, Amazon FBA, WooCommerce')
    expect(bodyText).toContain(
      'Dedicated DDP Direct Lines (e.g., YunExpress, 4PX) & Express Carriers'
    )

    const footer = page.locator('footer')
    await expect(footer.locator('a[href="mailto:yangjiang@56xyy.com"]')).toHaveCount(1)
    await expect(footer.locator('a[href="https://wa.me/8618998440228"]')).toBeVisible()
    await expect(footer.locator('[data-social-slot="linkedin"]')).toBeVisible()
    await expect(footer.locator('a[href^="tel:"]')).toHaveCount(0)
    await expect(page.locator('#float-contact a[href^="tel:"]')).toHaveCount(0)

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    )
    expect(overflow).toBeLessThanOrEqual(1)
  })

  test('auto-prefills embedded Discuss a plan inquiry form from URL query and submits payload', async ({
    page,
  }) => {
    let submitted: Record<string, unknown> | undefined
    await page.route('**/api/contact', async (route) => {
      submitted = route.request().postDataJSON() as Record<string, unknown>
      await route.fulfill({ status: 200, json: { success: true } })
    })

    await page.goto(
      '/en/cross-border-fulfillment?category=apparel&orders=1500&dest=US&platform=shopify'
    )

    const form = page.locator('#crossborder-inquiry-form')
    await expect(form.locator('select[name="platform"]')).toHaveValue('Shopify')
    await expect(form.locator('select[name="category"]')).toHaveValue('Apparel')
    await expect(form.locator('input[name="monthlyOrders"]')).toHaveValue('1500')
    await expect(form.locator('input[name="destination"]')).toHaveValue('United States (US)')
    await expect(page.locator('#cb-inquiry-prefill')).toBeVisible()
    await expect(page.locator('#cb-inquiry-prefill')).toContainText('Shopify')
    await expect(page.locator('#crossborder-inquiry')).toHaveClass(/is-prefilled/)

    // Validation check on empty required fields
    await page.locator('#cb-inquiry-submit').click()
    await expect(form.locator('input[name="name"]')).toHaveAttribute('aria-invalid', 'true')
    await expect(form.locator('input[name="name"]')).toBeFocused()

    // Complete with WhatsApp contact and submit
    await form.locator('input[name="name"]').fill('Taylor Brooks')
    await form.locator('input[name="contact"]').fill('+1 415 555 0199')
    await form.locator('textarea[name="notes"]').fill('Need hangtag relabeling and US DDP line.')
    await form.locator('input[name="privacyConsent"]').check()
    await page.locator('#cb-inquiry-submit').click()

    await expect(page.locator('#cb-inquiry-status')).toContainText('Thank you')
    expect(submitted).toMatchObject({
      leadSource: 'website_crossborder_en',
      formToken: expect.stringMatching(/^v1\.\d+\.[0-9a-f]{16}\./),
      name: 'Taylor Brooks',
      contact: '+1 415 555 0199',
      platform: 'Shopify',
      category: 'Apparel',
      monthlyOrders: '1500',
      destination: 'United States (US)',
      privacyConsent: 'true',
    })
  })

  test('omits language suggestion banner on all English routes while preserving manual switch', async ({
    page,
  }) => {
    for (const path of ['/en', '/en/about', '/en/services', '/en/cross-border-fulfillment']) {
      await page.goto(path)
      await expect(page.locator('#language-suggestion')).toHaveCount(0)
      await expect(page.locator('#site-language-switch')).toBeVisible()
    }
  })
})
