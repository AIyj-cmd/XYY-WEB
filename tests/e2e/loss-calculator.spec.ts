import { expect, test } from '@playwright/test'

test('loss calculator is reachable and both models respond at their input limits', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('footer').getByRole('link', { name: '仓配损耗测算' }).click()
  await expect(page).toHaveURL(/\/tools\/loss-calculator$/)
  await expect(page.getByRole('heading', { name: '鞋服仓配损耗测算' })).toBeVisible()
  await expect(page.locator('.calculator__disclaimer')).toContainText('测算说明')
  const pageCopy = await page.locator('main').innerText()
  expect(pageCopy).not.toMatch(/精确单价|最终报价/)
  await expect(page.locator('[data-output="selfWarehouseAnnualCost"]')).toContainText('–')
  await expect(page.locator('[data-output="cloudAnnualCost"]')).toContainText('–')
  const columns = await page
    .locator('.calculator__inputs, .calculator__results')
    .evaluateAll((nodes) =>
      nodes.map((node) => {
        const rect = node.getBoundingClientRect()
        return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
      })
    )
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => window.innerWidth)
  )
  if ((await page.evaluate(() => window.innerWidth)) <= 760) {
    expect(columns[1].y).toBeGreaterThanOrEqual(columns[0].y + columns[0].height - 1)
  } else {
    expect(columns[1].x).toBeGreaterThan(columns[0].x)
  }

  const dailyOrders = page.getByRole('spinbutton', { name: '日均发货单量' })
  const savings = page.locator('[data-output="annualSavings"]')
  const initialSavings = await savings.textContent()
  await dailyOrders.fill('20000')
  await expect(page.locator('[data-output="selfWarehouseAnnualCost"]')).toHaveText(
    '3,570.1 – 4,352.2 万元'
  )
  await expect(page.locator('[data-output="cloudAnnualCost"]')).toHaveText('2,441.8 – 3,223 万元')
  await expect(savings).toHaveText('347.2 – 1,910.3 万元')
  await dailyOrders.fill('50000')
  await expect(savings).not.toHaveText(initialSavings ?? '')
  await expect(dailyOrders).toHaveAttribute('aria-invalid', 'false')

  await dailyOrders.fill('50001')
  await expect(dailyOrders).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('[data-open-calculator-lead]')).toBeDisabled()
  await dailyOrders.fill('100')
  await expect(dailyOrders).toHaveAttribute('aria-invalid', 'false')
  await expect(page.locator('[data-open-calculator-lead]')).toBeEnabled()

  await page.getByRole('radio', { name: '退货上架损耗评估' }).check()
  await expect(page.locator('[data-output="annualDepreciation"]')).toContainText('–')
  const monthlyOrders = page.getByRole('spinbutton', { name: '月均发货单量' })
  const monthlyLoss = page.locator('[data-output="monthlyDepreciation"]')
  const initialLoss = await monthlyLoss.textContent()
  await monthlyOrders.fill('20000')
  await expect(page.locator('[data-output="currentMonthlyDepreciation"]')).toHaveText(
    '7 – 11.7 万元'
  )
  await expect(page.locator('[data-output="cloudMonthlyDepreciation"]')).toHaveText(
    '1.4 – 2.4 万元'
  )
  await expect(monthlyLoss).toHaveText('5.6 – 9.4 万元')
  await monthlyOrders.fill('1000000')
  await expect(monthlyLoss).not.toHaveText(initialLoss ?? '')
  await monthlyOrders.fill('2999')
  await expect(monthlyOrders).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('[data-open-calculator-lead]')).toBeDisabled()
  await monthlyOrders.fill('3000')
  await expect(monthlyOrders).toHaveAttribute('aria-invalid', 'false')
  await expect(page.locator('[data-open-calculator-lead]')).toBeEnabled()

  await page.getByRole('spinbutton', { name: '平均客单价' }).fill('50')
  await page.getByRole('spinbutton', { name: '综合退货率' }).fill('10')
  await page.locator('input[name="currentProcessHours"]').fill('48')
  await expect(page.locator('[data-output="monthlyDepreciation"]')).toHaveText('90 – 150 元')
})

test('calculator lead rejects invalid handles, preserves inputs after API rejection, then retries successfully', async ({
  page,
}) => {
  const requests: Record<string, unknown>[] = []
  await page.route('**/api/contact', async (route) => {
    requests.push(route.request().postDataJSON() as Record<string, unknown>)
    if (requests.length === 1) {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, error: '请求校验未通过，请检查信息' }),
      })
      return
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true }),
    })
  })

  await page.goto('/tools/loss-calculator')
  const warehouseAreaValue = Number(await page.locator('input[name="warehouseArea"]').inputValue())
  expect(warehouseAreaValue).toBeGreaterThanOrEqual(200)
  expect(warehouseAreaValue).toBeLessThanOrEqual(30000)
  await page.locator('[data-open-calculator-lead]').click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await dialog.getByLabel('联系人称呼').fill('测试联系人')
  const handle = dialog.getByLabel('手机号或微信号')
  await handle.fill('123')
  await dialog.getByRole('checkbox', { name: /我已阅读并同意/ }).check()
  await dialog.getByRole('button', { name: '提交咨询' }).click()
  await expect(dialog.locator('[data-lead-result]')).toContainText('有效的手机号或微信号')
  expect(requests).toHaveLength(0)

  await handle.fill('test_wechat')
  await dialog.getByLabel('品牌或公司名称（选填）').fill('示例品牌')
  await dialog.getByLabel('需要挂装仓储').check()
  await dialog.getByRole('button', { name: '提交咨询' }).click()
  await expect(dialog.locator('[data-lead-result]')).toContainText('请求校验未通过')
  await expect(dialog.getByLabel('联系人称呼')).toHaveValue('测试联系人')
  await expect(handle).toHaveValue('test_wechat')

  await dialog.getByRole('button', { name: '提交咨询' }).click()
  await expect(dialog.locator('[data-lead-result]')).toContainText('提交成功')
  expect(requests).toHaveLength(2)
  const payload = requests[1]
  expect(payload.leadSource).toBe('website_calculator')
  expect(payload.toolType).toBe('self_warehouse_vs_cloud')
  expect(payload.calculatorInputs).toMatchObject({
    category: 'womenswear',
    dailyOrders: 1000,
    warehouseArea: warehouseAreaValue,
    staffCount: 12,
    peakRatio: 3,
  })
  expect(payload.estimatedOutputs).toEqual(
    expect.objectContaining({
      selfWarehouseAnnualCost: expect.any(Object),
      cloudAnnualCost: expect.any(Object),
      annualSavings: expect.any(Object),
    })
  )
  expect(payload.contact).toMatchObject({
    name: '测试联系人',
    phoneOrWechat: 'test_wechat',
    company: '示例品牌',
    extraTags: ['需要挂装仓储'],
  })

  await dialog.getByRole('button', { name: '关闭' }).click()
  await page.getByRole('radio', { name: '退货上架损耗评估' }).check()
  await page.locator('[data-open-calculator-lead]').click()
  const returnDialog = page.getByRole('dialog')
  await returnDialog.getByLabel('联系人称呼').fill('测试联系人')
  await returnDialog.getByLabel('手机号或微信号').fill('13800138000')
  await returnDialog.getByRole('checkbox', { name: /我已阅读并同意/ }).check()
  await returnDialog.getByRole('button', { name: '提交咨询' }).click()
  await expect(returnDialog.locator('[data-lead-result]')).toContainText('提交成功')
  expect(requests).toHaveLength(3)
  expect(requests[2].toolType).toBe('return_depreciation')
  expect(requests[2].calculatorInputs).toMatchObject({
    monthlyOrders: 30000,
    aov: 260,
    returnRate: 45,
    currentProcessHours: 120,
  })
  expect(requests[2].estimatedOutputs).toEqual(
    expect.objectContaining({
      monthlyDepreciation: expect.any(Object),
      annualDepreciation: expect.any(Object),
    })
  )
})

test('lead dialog restores focus on Escape and blocks duplicate submissions while pending', async ({
  page,
}) => {
  let releaseResponse!: () => void
  const responseGate = new Promise<void>((resolve) => {
    releaseResponse = resolve
  })
  let requestCount = 0
  await page.route('**/api/contact', async (route) => {
    requestCount += 1
    await responseGate
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true }),
    })
  })
  await page.goto('/tools/loss-calculator')
  const trigger = page.locator('[data-open-calculator-lead]')
  await trigger.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(trigger).toBeFocused()

  await trigger.click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('联系人称呼').fill('测试联系人')
  await dialog.getByLabel('手机号或微信号').fill('13800138000')
  await dialog.getByRole('checkbox', { name: /我已阅读并同意/ }).check()
  const submit = dialog.getByRole('button', { name: '提交咨询' })
  const request = page.waitForRequest('**/api/contact')
  await submit.click()
  await request
  await expect(submit).toBeDisabled()
  expect(requestCount).toBe(1)
  releaseResponse()
  await expect(dialog.locator('[data-lead-result]')).toContainText('提交成功')
  expect(requestCount).toBe(1)
})
