import { expect, test, type Browser, type Locator, type Page } from '@playwright/test'

type FaqSchemaEntry = {
  name: string
  acceptedAnswer: { text: string }
}
type JsonLdSchema = {
  '@type'?: string
  url?: string
  mainEntity?: FaqSchemaEntry[]
}

const locales = [
  {
    path: '/tools/loss-calculator',
    language: 'zh-Hans',
    returnTool: '退货上架损耗评估',
    category: 'category',
    invalidInput: 'dailyOrders',
    inputLabel: '日均发货单量',
    otherPath: '/en/tools/loss-calculator',
  },
  {
    path: '/en/tools/loss-calculator',
    language: 'en',
    returnTool: 'Returns depreciation',
    category: 'category',
    invalidInput: 'dailyOrders',
    inputLabel: 'Average daily orders shipped',
    otherPath: '/tools/loss-calculator',
  },
] as const

async function getFaqData(page: Page) {
  const schemas = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((nodes): JsonLdSchema[] =>
      nodes.flatMap((node) => {
        const value = JSON.parse(node.textContent ?? 'null') as JsonLdSchema | JsonLdSchema[]
        return (Array.isArray(value) ? value : [value]) as JsonLdSchema[]
      })
    )
  return schemas
}

async function checkNoScriptResults(browser: Browser, baseURL: string, path: string) {
  const context = await browser.newContext({ javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    await page.goto(new URL(path, baseURL).href)
    await expect(page.locator('[data-output="annualSavings"]')).toBeVisible()
    await expect(page.locator('[data-output="annualDepreciation"]')).toBeVisible()
    return {
      warehouseResult: (await page.locator('[data-output="annualSavings"]').innerText()).trim(),
      returnResult: (await page.locator('[data-output="annualDepreciation"]').innerText()).trim(),
    }
  } finally {
    await context.close()
  }
}

for (const locale of locales) {
  test(`${locale.language} calculator headings and keyboard focus clear the navigation`, async ({
    page,
  }) => {
    const headerClearance = (locator: Locator) =>
      locator.evaluate(
        (element) =>
          element.getBoundingClientRect().top -
          document.querySelector('.site-header')!.getBoundingClientRect().bottom
      )

    await page.goto(locale.path)
    const heading = page.getByRole('heading', { level: 1 })
    await expect(heading).toBeInViewport()
    await expect.poll(() => headerClearance(heading)).toBeGreaterThanOrEqual(24)

    await page.goto(`${locale.path}#calculator-faq-heading`)
    const faqHeading = page.locator('#calculator-faq-heading')
    await expect.poll(async () => Math.round(await headerClearance(faqHeading))).toBe(16)

    const summaries = page.locator('.calculator-faq summary')
    const nextSummary = summaries.nth(1)
    await nextSummary.evaluate((element) =>
      window.scrollBy({ top: element.getBoundingClientRect().top - 16, behavior: 'instant' })
    )
    await expect.poll(() => headerClearance(nextSummary)).toBeLessThan(0)
    await summaries.first().evaluate((element) => element.focus({ preventScroll: true }))
    await page.keyboard.press('Tab')
    await expect(nextSummary).toBeFocused()
    await expect.poll(() => headerClearance(nextSummary)).toBeGreaterThanOrEqual(8)
  })

  test(`${locale.language} calculator keeps SSR results and initial state consistent`, async ({
    page,
    browser,
  }, testInfo) => {
    const baseURL = testInfo.project.use.baseURL as string
    const staticResults = await checkNoScriptResults(browser, baseURL, locale.path)

    await page.goto(locale.path)
    await expect(page.locator('html')).toHaveAttribute('lang', locale.language)
    await expect(page.locator('#language-suggestion')).toHaveCount(0)
    await expect(page.locator('[data-results="self_warehouse_vs_cloud"]')).toBeVisible()
    await expect(page.locator('[data-results="return_depreciation"]')).toBeHidden()
    await expect(page.locator('[data-calculator-error]')).toBeHidden()
    await expect(page.locator('[data-calculator-error]')).toHaveText('')
    await expect(page.locator('[data-output="annualSavings"]')).toHaveText(
      staticResults.warehouseResult
    )

    await page.getByRole('radio', { name: locale.returnTool }).check()
    await expect(page.locator('[data-results="return_depreciation"]')).toBeVisible()
    await expect(page.locator('[data-results="self_warehouse_vs_cloud"]')).toBeHidden()
    await expect(page.locator('[data-output="annualDepreciation"]')).toHaveText(
      staticResults.returnResult
    )
    const hours = page.locator('input[name="currentProcessHours"]')
    const hourSlider = page.locator('[data-range="currentProcessHours"]')
    const comparison = page.locator('[data-output="turnaroundComparison"]')
    await expect(hours).toHaveValue('120')
    await expect(comparison).toContainText('96')
    await hours.fill('36')
    await expect(comparison).toHaveText(
      locale.language === 'en' ? /XINYIYUAN.*12 hours/ : /新亦源.*12 小时/
    )
    await expect(page.locator('[data-output="monthlyDepreciation"]')).toHaveText(
      locale.language === 'en' ? '10,000 – 18,000 CNY' : '1 – 1.8 万元'
    )
    await hours.fill('24')
    await expect(hours).toHaveAttribute('aria-invalid', 'false')
    await expect(hourSlider).toHaveValue('24')
    await expect(comparison).toContainText(locale.language === 'en' ? 'Both' : '双方')
    const zeroLoss = locale.language === 'en' ? '0 CNY' : '0 元'
    await expect(page.locator('[data-output="monthlyDepreciation"]')).toHaveText(zeroLoss)
    await expect(page.locator('[data-output="annualDepreciation"]')).toHaveText(zeroLoss)
    await expect(page.locator('[data-open-calculator-lead]')).toBeEnabled()
    await hourSlider.press('ArrowRight')
    await expect(hours).toHaveValue('25')
    await expect(comparison).toContainText('1')
    await hourSlider.press('Home')
    await expect(hours).toHaveValue('1')
    await expect(comparison).toHaveText(
      locale.language === 'en' ? /Your warehouse.*23 hours/ : /您的仓库.*23 小时/
    )
    await expect(page.locator('[data-output="annualDepreciation"]')).toHaveText(zeroLoss)
    await expect(page.locator('[data-calculator-error]')).toBeHidden()
    await expect(page.locator('[data-calculator-error]')).toHaveText('')

    await page.locator('input[name="calculatorTool"][value="self_warehouse_vs_cloud"]').check()
    const orders = page.getByRole('spinbutton', { name: locale.inputLabel })
    await orders.fill('1750')
    const updatedOutput = await page.locator('[data-output="selfWarehouseAnnualCost"]').innerText()
    await expect(page.locator('[data-calculator-error]')).toBeHidden()
    await page.locator('input[name="category"]').nth(1).check()
    await expect(page.locator('[data-output="selfWarehouseAnnualCost"]')).not.toHaveText(
      updatedOutput
    )
    await expect(orders).toHaveValue('1750')

    await orders.fill('50001')
    await expect(orders).toHaveAttribute('aria-invalid', 'true')
    await expect(page.locator('[data-results="self_warehouse_vs_cloud"]')).toBeHidden()
    const error = page.locator('[data-calculator-error]')
    await expect(error).toBeVisible()
    await expect(error).not.toHaveText('')
    await orders.fill('1000')
    await expect(orders).toHaveAttribute('aria-invalid', 'false')
    await expect(page.locator('[data-results="self_warehouse_vs_cloud"]')).toBeVisible()
    await expect(error).toBeHidden()
    await expect(error).toHaveText('')

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    expect(canonical).toContain(locale.path)
    const app = (await getFaqData(page)).find((schema) => schema['@type'] === 'WebApplication')
    if (!app) throw new Error('WebApplication JSON-LD is missing')
    expect(app.url).toBe(canonical)

    const faqSchema = (await getFaqData(page)).find((schema) => schema['@type'] === 'FAQPage')
    if (!faqSchema?.mainEntity) throw new Error('FAQPage JSON-LD is missing mainEntity')
    const visibleFaq = await page.locator('.calculator-faq details').evaluateAll((items) =>
      items.map((item) => ({
        question: item.querySelector('summary')?.textContent?.trim(),
        answer: item.querySelector('p')?.textContent?.trim(),
      }))
    )
    const structuredFaq = faqSchema.mainEntity.map((entry) => ({
      question: entry.name,
      answer: entry.acceptedAnswer.text,
    }))
    expect(visibleFaq).toEqual(structuredFaq)
    const firstFaq = page.locator('.calculator-faq details').first()
    await expect(firstFaq).not.toHaveAttribute('open', '')
    await firstFaq.locator('summary').click()
    await expect(firstFaq).toHaveAttribute('open', '')
    await expect(firstFaq.locator('p')).toBeVisible()

    const switcher = page.locator('[data-language-switch]')
    await expect(switcher).toHaveAttribute('href', locale.otherPath)
    await switcher.click()
    await expect(page).toHaveURL(new RegExp(`${locale.otherPath.replaceAll('/', '\\/')}$`))
  })
}
