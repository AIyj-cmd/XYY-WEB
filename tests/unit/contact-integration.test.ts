import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createContactFormToken } from '@/lib/contact/form-token'
import { POST, __resetContactRateLimitForTests } from '@/pages/api/contact'

const token = 'contact-create-token-32-bytes-long'
const lead = {
  name: '张三',
  countryOrRegion: '中国',
  phone: '+44 (20) 7946-0958',
  company: '新星服饰',
  email: 'ops@xinxing-apparel.cn',
  service: '鞋服云仓',
  message: '想了解仓配一体方案',
  privacyConsent: 'on',
}
const services = [
  '鞋服云仓',
  '退货质检',
  '后整修复',
  '跨境云仓',
  '华南鞋服云仓',
  '华东鞋服云仓',
  '直播电商仓配',
  'B2B门店仓配',
]
const request = (body: Record<string, unknown>) =>
  new Request('https://56xyy.com/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://56xyy.com',
      'Sec-Fetch-Site': 'same-origin',
    },
    body: JSON.stringify({
      formToken: createContactFormToken({ now: Date.now() - 5_000 }),
      ...body,
    }),
  })
const post = (body: Record<string, unknown>) => POST({ request: request(body) } as any)

function mockSave(response = new Response(null, { status: 204 })) {
  const fetchMock = vi.fn(async () => response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('contact CMS storage', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.stubEnv('DIRECTUS_URL', 'https://directus.test')
    vi.stubEnv('DIRECTUS_CONTACT_TOKEN', token)
    __resetContactRateLimitForTests()
  })

  it('atomically saves validated fields and the pending notification without visitor overrides', async () => {
    const save = mockSave()
    const response = await post({
      ...lead,
      owner_id: 99,
      status: 'attacker',
      notification_status: 'sent',
      notification_attempts: 999,
      wecom_webhook: 'https://attacker.test',
      source: 'attacker',
    })
    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual({ success: true })
    expect(save).toHaveBeenCalledOnce()
    expect(save).toHaveBeenCalledWith(
      'https://directus.test/items/contact_leads',
      expect.objectContaining({
        method: 'POST',
        redirect: 'error',
        signal: expect.any(AbortSignal),
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      })
    )
    expect(JSON.parse((save.mock.calls[0] as any)[1].body)).toEqual({
      name: lead.name,
      phone: lead.phone,
      company: lead.company,
      email: lead.email,
      service: lead.service,
      message: lead.message,
      country_or_region: lead.countryOrRegion,
      source: 'website',
      notification_status: 'pending',
      notification_attempts: 0,
    })
  })

  it.each(services)('preserves the selected %s service', async (service) => {
    const save = mockSave()
    expect((await post({ ...lead, service })).status).toBe(200)
    expect(JSON.parse((save.mock.calls[0] as any)[1].body).service).toBe(service)
  })

  it('saves English enquiries with no telephone and trimmed country independently from the full message', async () => {
    const save = mockSave()
    const message = 'Full demand '.repeat(90).trim()
    expect(
      (
        await post({
          ...lead,
          locale: 'en',
          phone: '',
          countryOrRegion: '　United Kingdom　',
          message,
        })
      ).status
    ).toBe(200)
    const stored = JSON.parse((save.mock.calls[0] as any)[1].body)
    expect(stored).toMatchObject({ phone: '', country_or_region: 'United Kingdom', message })
    expect(stored).not.toHaveProperty('locale')
  })

  it.each([200, 201])('accepts a %s saved-item response', async (status) => {
    mockSave(Response.json({ data: { id: 1 } }, { status }))
    expect((await post(lead)).status).toBe(200)
  })

  it.each([
    [202, {}],
    [400, {}],
    [401, {}],
    [403, {}],
    [500, {}],
    [200, {}],
    [200, { data: null }],
    [200, { data: {} }],
    [200, { data: { id: 1 }, errors: [] }],
    [200, { data: [{ id: 1 }] }],
  ])('rejects an unconfirmed save response (%s)', async (status, body) => {
    mockSave(Response.json(body, { status }))
    expect((await post(lead)).status).toBe(503)
  })

  it.each(['bad JSON', 'network', 'timeout'])('fails closed on %s', async (failure) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        if (failure === 'bad JSON') return new Response('not JSON')
        throw new Error(failure)
      })
    )
    const response = await post(lead)
    expect(response.status).toBe(503)
    await expect(response.json()).resolves.toMatchObject({ code: 'storage_unavailable' })
  })

  it.each([
    'http://directus.test',
    'https://user:password@directus.test',
    'https://directus.test?token=secret',
    'https://directus.test/#fragment',
    'invalid',
  ])('rejects unsafe CMS URL %s without sending', async (url) => {
    vi.stubEnv('DIRECTUS_URL', url)
    const save = mockSave()
    expect((await post(lead)).status).toBe(503)
    expect(save).not.toHaveBeenCalled()
  })

  it.each(['http://127.0.0.1:8055', 'http://[::1]:8055', 'http://localhost:8055'])(
    'allows explicit loopback CMS %s',
    async (url) => {
      vi.stubEnv('DIRECTUS_URL', url)
      mockSave()
      expect((await post(lead)).status).toBe(200)
    }
  )

  it.each([
    'DIRECTUS_CONTENT_TOKEN',
    'DIRECTUS_CONTACT_WORKER_TOKEN',
    'DIRECTUS_NEWS_WRITE_TOKEN',
    'DIRECTUS_TOKEN',
  ])('rejects reuse of %s without sending', async (name) => {
    vi.stubEnv(name, token)
    const save = mockSave()
    expect((await post(lead)).status).toBe(503)
    expect(save).not.toHaveBeenCalled()
  })

  it('rejects missing or short storage tokens without sending', async () => {
    vi.stubEnv('DIRECTUS_CONTACT_TOKEN', 'short')
    const save = mockSave()
    expect((await post(lead)).status).toBe(503)
    expect(save).not.toHaveBeenCalled()
  })
})
