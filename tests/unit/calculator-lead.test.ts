import { beforeEach, describe, expect, it, vi } from 'vitest'
import { calculateCalculator, calculatorDefaults } from '@/lib/calculator/model'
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
})
const post = (body: unknown) =>
  POST({
    request: new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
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
      contact: { ...payload().contact, phoneOrWechat: '13800138000' },
    }
    expect((await post(data)).status).toBe(200)
    expect(
      JSON.parse((save.mock.calls[0] as unknown as [string, RequestInit])[1].body as string).phone
    ).toBe('13800138000')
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
  it('honors the existing honeypot without storing', async () => {
    const save = vi.fn()
    vi.stubGlobal('fetch', save)
    expect((await post({ ...payload(), website: 'spam' })).status).toBe(200)
    expect(save).not.toHaveBeenCalled()
  })
})
