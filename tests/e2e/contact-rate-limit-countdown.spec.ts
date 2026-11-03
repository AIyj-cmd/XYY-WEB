import { expect, test } from '@playwright/test'

import {
  expectPreserved,
  fillOptional,
  fillRequired,
  result,
  submit,
} from './helpers/contact-mobile'

test.beforeEach(async ({ page }) => {
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue()
    return route.abort('blockedbyclient')
  })
})

const cases = [
  ['zh', '/contact', '提交过于频繁，请在 1 秒后重试。', '现在可以再次提交咨询。'],
  [
    'en',
    '/en/contact',
    'Too many submissions. Please try again in 1s.',
    'You can submit your enquiry again.',
  ],
] as const

for (const [locale, path, countdown, expired] of cases) {
  test(`${locale} uses JSON retry delay, expires, and preserves the enquiry`, async ({
    page,
  }, testInfo) => {
    let requests = 0
    await page.route('**/api/contact', (route) => {
      requests += 1
      return route.fulfill({
        status: 429,
        headers: { 'retry-after': 'not-a-number' },
        json: {
          error: '提交过于频繁，请稍后再试',
          code: 'rate_limited',
          retryAfterSeconds: 1,
        },
      })
    })
    await page.goto(path)
    await fillRequired(page, locale)
    await fillOptional(page, locale)
    await submit(page).click()
    await expect(result(page)).toContainText(countdown)
    await expect(result(page)).toContainText(expired, { timeout: 3_000 })
    await expectPreserved(page, locale)
    expect(requests).toBe(1)

    const artifactDirectory = process.env.PLAYWRIGHT_ARTIFACTS_DIR ?? 'output/playwright'
    await page.screenshot({
      path: `${artifactDirectory}/contact-${locale}-${testInfo.project.name}-countdown-expired.png`,
    })
  })

  test(`${locale} suppresses a duplicate submit while the first request is pending`, async ({
    page,
  }) => {
    let requests = 0
    let release: (() => void) | undefined
    await page.route('**/api/contact', async (route) => {
      requests += 1
      await new Promise<void>((resolve) => {
        release = resolve
      })
      return route.fulfill({ status: 200, json: { success: true } })
    })
    await page.goto(path)
    await fillRequired(page, locale)
    await fillOptional(page, locale)
    await submit(page).click()
    await expect(submit(page)).toBeDisabled()
    await expect(submit(page)).toHaveAttribute('aria-busy', 'true')
    await page
      .locator('#contact-form')
      .evaluate((form) => (form as HTMLFormElement).requestSubmit())
    await expect.poll(() => requests).toBe(1)
    release?.()
    await expect(result(page)).toContainText(locale === 'zh' ? '提交成功' : 'Thank you')
    await expect(submit(page)).toBeEnabled()
    await expect(page.locator('#contact-form #name')).toHaveValue('')
    expect(requests).toBe(1)
  })
}

test('en clears the old timer before a validation retry', async ({ page }) => {
  let requests = 0
  await page.route('**/api/contact', (route) => {
    requests += 1
    return route.fulfill({
      status: 429,
      headers: { 'retry-after': '30' },
      json: { error: '提交过于频繁，请稍后再试', code: 'rate_limited', retryAfterSeconds: 30 },
    })
  })
  await page.goto('/en/contact')
  await fillRequired(page, 'en')
  await fillOptional(page, 'en')
  await submit(page).click()
  await expect(result(page)).toContainText('Too many submissions. Please try again in 30s.')

  await page.locator('#contact-form #email').fill('not-an-email')
  await submit(page).click()
  await expect(result(page)).toContainText('Please enter a valid email address.')
  await page.waitForTimeout(1_100)
  await expect(result(page)).toContainText('Please enter a valid email address.')
  await expect(page.locator('#contact-form #name')).toHaveValue('QA apparel brand')
  await expect(page.locator('#contact-form #countryOrRegion')).toHaveValue('United Kingdom')
  await expect(page.locator('#contact-form #email')).toHaveValue('not-an-email')
  await expect(page.locator('#contact-form #phone')).toHaveValue('+1 (555) 123-4567')
  await expect(page.locator('#contact-form #message')).toHaveValue(
    'Need an apparel fulfilment discussion.'
  )
  await expect(page.getByRole('checkbox')).toBeChecked()
  expect(requests).toBe(1)
})
