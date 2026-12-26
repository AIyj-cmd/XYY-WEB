import { beforeEach, describe, expect, it, vi } from 'vitest'
import { calculateCalculator, calculatorDefaults } from '@/lib/calculator/model'
import { createContactFormToken } from '@/lib/contact/form-token'
import { POST, __resetContactRateLimitForTests } from '@/pages/api/contact'

const input = calculatorDefaults.self_warehouse_vs_cloud
const payload = () => ({
  leadSource: 'website_calculator',
  toolType: 'self_warehouse_vs_cloud',
  calculatorInputs: input,
  estimatedOutputs: calculateCalculator('self_warehouse_vs_cloud', input),
  contact: {
    name: '测试',
    phoneOrWechat: 'test_wechat',
    company: '示例',
    extraTags: ['需要挂装仓储'],
  },
  privacyConsent: 'on',
  website: '',
  formToken: createContactFormToken({ now: Date.now() - 5_000 }),
})
const post = (body: unknown) =>
  POST({
    request: new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'http://localhost',
        'sec-fetch-site': 'same-origin',
      },
      body: JSON.stringify(body),
    }),
  } as never)

describe('calculator lead contact pipeline', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.stubEnv('DIRECTUS_URL', 'http://127.0.0.1:8055')
    vi.stubEnv('DIRECTUS_CONTACT_TOKEN', 'contact-create-token-32-bytes-long')
    __resetContactRateLimitForTests()
  })
  it('saves WeChat and complete verified inputs and recalculated outputs in the existing notification pipeline', async () => {
    const save = vi.fn(async () => new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', save)
    const data = payload()
    data.estimatedOutputs.rent.min = 0
    expect((await post(data)).status).toBe(200)
    const stored = JSON.parse(
      (save.mock.calls[0] as unknown as [string, RequestInit])[1].body as string
    )
    expect(stored.phone).toBe('')
    expect(stored.notification_status).toBe('pending')
    expect(stored.message).toContain('test_wechat')
    expect(stored.message).toContain(JSON.stringify(input))
    expect(stored.message).toContain(
      JSON.stringify(calculateCalculator('self_warehouse_vs_cloud', input))
    )
  })
  it('accepts a phone and the return calculator', async () => {
    const save = vi.fn(async () => new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', save)
    const data = {
      ...payload(),
      toolType: 'return_depreciation',
      calculatorInputs: calculatorDefaults.return_depreciation,
      estimatedOutputs: calculateCalculator(
        'return_depreciation',
        calculatorDefaults.return_depreciation
      ),
      contact: { ...payload().contact, phoneOrWechat: '13922184567' },
    }
    expect((await post(data)).status).toBe(200)
    const stored = JSON.parse(
      (save.mock.calls[0] as unknown as [string, RequestInit])[1].body as string
    )
    expect(stored.phone).toBe('13922184567')
    expect(stored.message).toContain('新亦源云仓示例每月可少损失的货值')
  })
  it.each([
    { privacyConsent: '' },
    { contact: { ...payload().contact, phoneOrWechat: '123' } },
    { calculatorInputs: { ...input, unexpected: 1 } },
    { estimatedOutputs: {} },
    { contact: { ...payload().contact, extraTags: ['unknown'] } },
  ])('rejects invalid or unapproved input %#', async (change) => {
    const save = vi.fn()
    vi.stubGlobal('fetch', save)
    expect((await post({ ...payload(), ...change })).status).toBe(400)
    expect(save).not.toHaveBeenCalled()
  })
  it.each(['self_warehouse_vs_cloud', 'return_depreciation'] as const)(
    'accepts complete legacy %s output and recalculates',
    async (toolType) => {
      const save = vi.fn(async () => new Response(null, { status: 204 }))
      vi.stubGlobal('fetch', save)
      const calculatorInputs = calculatorDefaults[toolType]
      const outputs = calculateCalculator(toolType, calculatorInputs)
      const legacy = { ...outputs } as Record<string, unknown>
      delete legacy.selfDispatchCost
      delete legacy.currentMonthlyDepreciation
      delete legacy.cloudMonthlyDepreciation
      expect(
        (await post({ ...payload(), toolType, calculatorInputs, estimatedOutputs: legacy })).status
      ).toBe(200)
      const stored = JSON.parse(
        (save.mock.calls[0] as unknown as [string, RequestInit])[1].body as string
      )
      expect(stored.message).toContain(JSON.stringify(outputs))
      delete legacy[Object.keys(legacy)[0]]
      expect(
        (await post({ ...payload(), toolType, calculatorInputs, estimatedOutputs: legacy })).status
      ).toBe(400)
    }
  )
  it('accepts extreme inputs with long valid contact and all tags within the message limit', async () => {
    const save = vi.fn(async () => new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', save)
    const calculatorInputs = {
      ...input,
      dailyOrders: 50000,
      warehouseArea: 30000,
      staffCount: 300,
      peakRatio: 5 as const,
    }
    const { calculatorLeadTags } = await import('@/lib/calculator/lead-options')
    const data = {
      ...payload(),
      calculatorInputs,
      estimatedOutputs: calculateCalculator('self_warehouse_vs_cloud', calculatorInputs),
      contact: {
        ...payload().contact,
        phoneOrWechat: 'a'.repeat(20),
        extraTags: [...calculatorLeadTags],
      },
    }
    expect((await post(data)).status).toBe(200)
    const stored = JSON.parse(
      (save.mock.calls[0] as unknown as [string, RequestInit])[1].body as string
    )
    expect(stored.message.length).toBeLessThanOrEqual(1100)
  })
  it('accepts return extremes and fractional values with maximum valid contact and tags', async () => {
    const save = vi.fn(async () => new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', save)
    const calculatorInputs = {
      monthlyOrders: 1000000,
      aov: 4999.123456789,
      returnRate: 79.123456789,
      currentProcessDays: 15,
    }
    const { calculatorLeadTags } = await import('@/lib/calculator/lead-options')
    const data = {
      ...payload(),
      toolType: 'return_depreciation',
      calculatorInputs,
      estimatedOutputs: calculateCalculator('return_depreciation', calculatorInputs),
      contact: {
        ...payload().contact,
        phoneOrWechat: 'a'.repeat(20),
        extraTags: [...calculatorLeadTags],
      },
    }
    expect((await post(data)).status).toBe(200)
  })
  it('normalizes legacy return requests and rejects mixed or missing duration', async () => {
    const save = vi.fn(async () => new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', save)
    const { currentProcessHours, ...base } = calculatorDefaults.return_depreciation
    const legacy = { ...base, currentProcessDays: 5 }
    const estimatedOutputs = calculateCalculator('return_depreciation', legacy)
    const data = {
      ...payload(),
      toolType: 'return_depreciation',
      calculatorInputs: legacy,
      estimatedOutputs,
    }
    expect((await post(data)).status).toBe(200)
    const stored = JSON.parse(
      (save.mock.calls[0] as unknown as [string, RequestInit])[1].body as string
    )
    expect(stored.message).toContain(JSON.stringify({ ...base, currentProcessHours }))
    for (const calculatorInputs of [
      base,
      { ...legacy, currentProcessHours },
      { ...legacy, currentProcessDays: 1.5 },
      { ...base, currentProcessHours: 361 },
    ]) {
      expect((await post({ ...data, calculatorInputs })).status).toBe(400)
    }
    expect(save).toHaveBeenCalledTimes(1)
  })
  it('honors the existing honeypot without storing', async () => {
    const save = vi.fn()
    vi.stubGlobal('fetch', save)
    expect((await post({ ...payload(), website: 'spam' })).status).toBe(200)
    expect(save).not.toHaveBeenCalled()
  })
})
