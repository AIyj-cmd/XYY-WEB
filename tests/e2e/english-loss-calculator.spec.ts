import { expect, test } from '@playwright/test'

const calculatorPath = '/en/tools/loss-calculator'

test('English loss calculator experience and lead flow', async ({ page }, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const mobile = testInfo.project.name === 'mobile'
  await page.goto(calculatorPath)

  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/en\/tools\/loss-calculator$/
  )
  await expect(page.locator('.calculator')).toHaveAttribute('data-locale', 'en')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Warehouse loss calculator' })
  ).toBeVisible()
  await expect(page.locator('[data-output="selfWarehouseAnnualCost"]')).toContainText('CNY')
  await expect(page.locator('[data-output="cloudAnnualCost"]')).toContainText('CNY')
  await expect(page.locator('[data-output="annualSavings"]')).toContainText('CNY')
  await expect(
    page.locator('footer').getByRole('link', { name: 'Warehouse loss calculator' })
  ).toHaveAttribute('href', calculatorPath)

  const mainCopy = await page.locator('main').innerText()
  expect(mainCopy).not.toMatch(/[\u3400-\u9fff]/)
  const docWidth = await page.evaluate(() => document.documentElement.scrollWidth)
  const viewportWidth = await page.evaluate(() => window.innerWidth)
  expect(docWidth).toBeLessThanOrEqual(viewportWidth)

  if (!mobile) await page.screenshot({ path: testInfo.outputPath('desktop.png'), fullPage: true })

  const dailyOrders = page.getByRole('spinbutton', { name: 'Average daily orders shipped' })
  const savings = page.locator('[data-output="annualSavings"]')
  const initialSavings = await savings.textContent()
  await dailyOrders.fill('50000')
  await expect(savings).not.toHaveText(initialSavings ?? '')
  await expect(dailyOrders).toHaveAttribute('aria-invalid', 'false')
  await dailyOrders.fill('50001')
  await expect(dailyOrders).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('[data-open-calculator-lead]')).toBeDisabled()
  await dailyOrders.fill('100')
  await expect(page.locator('[data-open-calculator-lead]')).toBeEnabled()

  await page.getByRole('radio', { name: 'Returns depreciation' }).check()
  const monthlyOrders = page.getByRole('spinbutton', { name: 'Average monthly orders shipped' })
  const monthlyOutput = page.locator('[data-output="monthlyDepreciation"]')
  await monthlyOrders.fill('3000')
  await page.getByRole('spinbutton', { name: 'Average order value' }).fill('50')
  await page.getByRole('spinbutton', { name: 'Overall return rate' }).fill('10')
  await page.locator('input[name="currentProcessHours"]').fill('48')
  await expect(monthlyOutput).toHaveText('90 – 150 CNY')
  await monthlyOrders.fill('2999')
  await expect(monthlyOrders).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('[data-open-calculator-lead]')).toBeDisabled()
  await monthlyOrders.fill('3000')
  await expect(page.locator('[data-open-calculator-lead]')).toBeEnabled()

  const requests: Record<string, unknown>[] = []
  let attempt = 0
  await page.route('**/api/contact', async (route) => {
    const body = route.request().postDataJSON() as Record<string, unknown>
    requests.push(body)
    attempt += 1
    if (attempt === 1) {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, error: 'invalid test fixture' }),
      })
    } else if (attempt === 2) {
      await route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, error: 'rate limited test fixture' }),
      })
    } else {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      })
    }
  })

  await page.locator('[data-open-calculator-lead]').click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('link', { name: 'Privacy Notice' })).toHaveAttribute(
    'href',
    '/en/privacy'
  )
  if (mobile)
    await page.screenshot({ path: testInfo.outputPath('mobile-dialog.png'), fullPage: true })
  await dialog.getByLabel('Contact name').fill('QA Test Contact')
  const handle = dialog.getByLabel('Phone number or WeChat ID')
  await handle.fill('bad')
  await dialog.getByRole('checkbox', { name: /Privacy Notice/ }).check()
  await dialog.getByRole('button', { name: 'Submit enquiry' }).click()
  await expect(dialog.locator('[data-lead-result]')).toContainText(
    'Enter a valid phone number or WeChat ID'
  )
  expect(requests).toHaveLength(0)

  await handle.fill('qa_wechat1')
  await dialog.getByLabel('Brand or company name (optional)').fill('Example Brand')
  await dialog.getByLabel('Hanging garment storage').check()
  await dialog.getByRole('button', { name: 'Submit enquiry' }).click()
  await expect(dialog.locator('[data-lead-result]')).toContainText(
    'Please check your information and estimate'
  )
  await expect(dialog.getByLabel('Contact name')).toHaveValue('QA Test Contact')
  await dialog.getByRole('button', { name: 'Submit enquiry' }).click()
  await expect(dialog.locator('[data-lead-result]')).toContainText('Too many submissions')
  await dialog.getByRole('button', { name: 'Submit enquiry' }).click()
  await expect(dialog.locator('[data-lead-result]')).toContainText('Submitted successfully')
  expect(requests).toHaveLength(3)
  expect(requests[2].leadSource).toBe('website_calculator')
  expect(requests[2].formToken).toMatch(/^v1\.\d+\.[0-9a-f]{16}\./)
  expect(requests[2].toolType).toBe('return_depreciation')
  expect(requests[2].contact).toMatchObject({
    name: 'QA Test Contact',
    phoneOrWechat: 'qa_wechat1',
    company: 'Example Brand',
    extraTags: ['需要挂装仓储'],
  })

  await dialog.getByRole('button', { name: 'Close' }).click()
  await page.getByRole('link', { name: /中文/ }).click()
  await expect(page).toHaveURL(/\/tools\/loss-calculator$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans')
  expect(errors).toEqual([])
})
