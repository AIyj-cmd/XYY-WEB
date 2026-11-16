import { expect, test, type Page, type Route } from '@playwright/test'
type ContactMode =
  | 'busy'
  | 'success'
  | 'validation'
  | 'storage'
  | 'rate-limited'
  | 'rate-limited-json'
  | 'rate-limited-invalid-header'
  | 'unknown'
  | 'unknown-toString'
  | 'unknown-constructor'
  | 'unknown-proto'
  | 'malformed200-empty'
  | 'malformed200-null'
  | 'malformed200-false'
  | 'malformed200-invalid-json'
  | 'malformed'
  | 'network'
const enquiry = {
  name: 'QA apparel brand',
  countryOrRegion: 'United Kingdom',
  email: 'buyer@example.com',
  phone: '+1 (555) 123-4567',
  requirements: 'Need a local fulfilment discussion.',
}
const thankYou = 'Thank you. Our business team will follow up'
const fallback =
  'We could not submit your enquiry. Please try again and keep your details in the form.'
const emailField = (page: Page) => page.getByRole('textbox', { name: 'Email', exact: true })
const requirementsField = (page: Page) =>
  page.getByRole('textbox', { name: 'Your enquiry (optional)', exact: true })
const submitButton = (page: Page) => page.locator('#contact-form button[type="submit"]')
test.beforeEach(async ({ page }) => {
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue()
    return route.abort('blockedbyclient')
  })
})
async function fillEnglishEnquiry(page: Page) {
  await page.locator('[data-contact-optional-fields] summary').click()
  await page.getByLabel('Your name').fill(enquiry.name)
  await page.getByLabel('Country or region').fill(enquiry.countryOrRegion)
  await emailField(page).fill(enquiry.email)
  await page.getByLabel('Phone number (optional)').fill(enquiry.phone)
  await requirementsField(page).fill(enquiry.requirements)
  await page.getByRole('checkbox').check()
}
async function serveContact(route: Route, mode: Exclude<ContactMode, 'busy'>) {
  if (mode === 'network') return route.abort('failed')
  if (mode === 'malformed') return route.fulfill({ status: 502, body: '{' })
  if (mode === 'success') return route.fulfill({ status: 200, json: { success: true } })
  if (mode === 'malformed200-empty') return route.fulfill({ status: 200, json: {} })
  if (mode === 'malformed200-null') return route.fulfill({ status: 200, json: null })
  if (mode === 'malformed200-false') return route.fulfill({ status: 200, json: { success: false } })
  if (mode === 'malformed200-invalid-json') {
    return route.fulfill({
      status: 200,
      body: '{',
      headers: { 'content-type': 'application/json' },
    })
  }
  if (mode === 'validation') {
    return route.fulfill({
      status: 400,
      json: { error: '请输入有效的手机号或座机号', code: 'validation_failed' },
    })
  }
  if (mode === 'storage') {
    return route.fulfill({
      status: 503,
      json: { error: '提交失败，请稍后重试', code: 'storage_unavailable' },
    })
  }
  if (
    mode === 'rate-limited' ||
    mode === 'rate-limited-json' ||
    mode === 'rate-limited-invalid-header'
  ) {
    const retryAfterSeconds = mode === 'rate-limited' ? 3 : mode === 'rate-limited-json' ? 1 : 2
    return route.fulfill({
      status: 429,
      headers:
        mode === 'rate-limited-json'
          ? undefined
          : { 'retry-after': mode === 'rate-limited' ? '3' : 'not-a-number' },
      json: {
        error: '提交过于频繁，请稍后再试',
        code: 'rate_limited',
        retryAfterSeconds,
      },
    })
  }
  if (mode === 'unknown-toString' || mode === 'unknown-constructor' || mode === 'unknown-proto') {
    const code = mode === 'unknown-proto' ? '__proto__' : mode.slice('unknown-'.length)
    return route.fulfill({ status: 500, json: { error: '内部文字不应显示', code } })
  }
  return route.fulfill({ status: 500, json: { error: '内部文字不应显示', code: 'mystery' } })
}
const responseCases: Array<[Exclude<ContactMode, 'busy'>, string]> = [
  ['success', thankYou],
  ['validation', 'Please provide a valid email address and consent'],
  [
    'storage',
    'We could not save your enquiry. Please try again and keep your details in the form.',
  ],
  ['rate-limited', 'Too many submissions. Please try again in 3s.'],
  ['rate-limited-json', 'Too many submissions. Please try again in 1s.'],
  ['rate-limited-invalid-header', 'Too many submissions. Please try again in 2s.'],
  ['unknown', fallback],
  ['unknown-toString', fallback],
  ['unknown-constructor', fallback],
  ['unknown-proto', fallback],
  ['malformed200-empty', fallback],
  ['malformed200-null', fallback],
  ['malformed200-false', fallback],
  ['malformed200-invalid-json', fallback],
  ['malformed', fallback],
  ['network', fallback],
]
async function expectSubmissionState(page: Page, mode: Exclude<ContactMode, 'busy'>) {
  const result = page.locator('#form-result')
  await expect(result).not.toContainText('提交')
  await expect(submitButton(page)).toBeEnabled()
  if (mode === 'success') {
    await expect(page.getByLabel('Your name')).toHaveValue('')
    await expect(page.getByLabel('Country or region')).toHaveValue('')
    await expect(requirementsField(page)).toHaveValue('')
    await expect(page.getByRole('checkbox')).not.toBeChecked()
    await expect(result).not.toContainText('We could not')
    return
  }
  await expect(page.getByLabel('Your name')).toHaveValue(enquiry.name)
  await expect(page.getByLabel('Country or region')).toHaveValue(enquiry.countryOrRegion)
  await expect(emailField(page)).toHaveValue(enquiry.email)
  await expect(page.getByLabel('Phone number (optional)')).toHaveValue(enquiry.phone)
  await expect(requirementsField(page)).toHaveValue(enquiry.requirements)
  await expect(page.getByRole('checkbox')).toBeChecked()
  await expect(result).not.toContainText('Thank you')
}
test('uses the JSON retry delay when Retry-After is absent and announces expiry', async ({
  page,
}) => {
  await page.route('**/api/contact', (route) => serveContact(route, 'rate-limited-json'))
  await page.goto('/en/contact')
  await fillEnglishEnquiry(page)
  await submitButton(page).click()
  await expect(page.locator('#form-result')).toContainText(
    'Too many submissions. Please try again in 1s.'
  )
  await expect(page.locator('#form-result')).toContainText('You can submit your enquiry again.', {
    timeout: 2_000,
  })
  await expectSubmissionState(page, 'rate-limited-json')
})
test('localizes busy English contact submission and clears on success', async ({ page }) => {
  let releaseBusy: (() => void) | undefined
  await page.route('**/api/contact', async (route) => {
    await new Promise<void>((resolve) => {
      releaseBusy = resolve
    })
    return route.fulfill({ status: 200, json: { success: true } })
  })
  await page.goto('/en/contact')
  await expect(emailField(page)).toHaveAttribute('required', '')
  await expect(page.getByLabel('Phone number (optional)')).not.toHaveAttribute('required', '')
  await expect(page.getByText('China domestic hotline.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'International enquiries' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'enquiry form below' })).toHaveAttribute(
    'href',
    '#contact-form'
  )
  await fillEnglishEnquiry(page)
  await submitButton(page).click()
  await expect(submitButton(page)).toBeDisabled()
  await expect(submitButton(page)).toHaveAttribute('aria-busy', 'true')
  await expect(submitButton(page)).toHaveText('Submitting…')
  releaseBusy?.()
  await expect(page.locator('#form-result')).toContainText(thankYou)
  await expectSubmissionState(page, 'success')
})
for (const [mode, expected] of responseCases) {
  test(`shows ${mode} English contact response`, async ({ page }) => {
    await page.route('**/api/contact', (route) => serveContact(route, mode))
    await page.goto('/en/contact')
    await fillEnglishEnquiry(page)
    await submitButton(page).click()
    await expect(page.locator('#form-result')).toContainText(expected)
    await expectSubmissionState(page, mode)
  })
}
test('rejects invalid English fields locally and preserves values', async ({ page }) => {
  let requests = 0
  await page.route('**/api/contact', async (route) => {
    requests += 1
    await route.fulfill({ status: 200, json: { success: true } })
  })
  await page.goto('/en/contact')
  await page.locator('[data-contact-optional-fields] summary').click()
  await page.getByLabel('Your name').fill(enquiry.name)
  await page.getByLabel('Country or region').fill(enquiry.countryOrRegion)
  await requirementsField(page).fill(enquiry.requirements)
  await page.getByRole('checkbox').check()
  await submitButton(page).click()
  await expect(page.locator('#form-result')).toContainText('Please enter your email address.')
  await expect(page.getByLabel('Your name')).toHaveValue(enquiry.name)
  await emailField(page).fill(enquiry.email)
  await page.getByLabel('Phone number (optional)').fill('123')
  await submitButton(page).click()
  await expect(page.locator('#form-result')).toContainText(
    'Enter a mainland China mobile number or an international number with + and country code.'
  )
  await expect(page.getByLabel('Phone number (optional)')).toHaveValue('123')
  expect(requests).toBe(0)
})
