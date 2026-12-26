import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createContactFormToken } from '@/lib/contact/form-token'
import { POST, __resetContactRateLimitForTests } from '@/pages/api/contact'

function request(body: Record<string, unknown>) {
  const payload = JSON.stringify({
    formToken: createContactFormToken({ now: Date.now() - 5_000 }),
    ...body,
  })
  return new Request('https://56xyy.com/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': String(payload.length),
      Origin: 'https://56xyy.com',
      'Sec-Fetch-Site': 'same-origin',
    },
    body: payload,
  })
}

const validLead = {
  name: '张三',
  countryOrRegion: '中国',
  phone: '+1 (555) 123-4567',
  message: '想了解仓配一体方案',
  privacyConsent: 'on',
}

describe('contact country or region API validation', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.stubEnv('DIRECTUS_URL', 'https://directus.test')
    vi.stubEnv('DIRECTUS_CONTACT_TOKEN', 't'.repeat(32))
    __resetContactRateLimitForTests()
  })

  it.each([
    ['Unicode whitespace only', '　'],
    ['non-string', { value: '中国' }],
    ['overlong', '中'.repeat(81)],
    ['line break', '中国\n香港'],
  ])('rejects a %s country or region before storage', async (_label, countryOrRegion) => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const response = await POST({ request: request({ ...validLead, countryOrRegion }) } as any)

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toMatchObject({ code: 'validation_failed' })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each([
    [{ phone: '13922184567', privacyConsent: 'on' }, '13922184567', null],
    [
      { locale: 'en', email: 'buyer@urbanthread.co', privacyConsent: 'on' },
      '',
      'buyer@urbanthread.co',
    ],
  ])('stores a minimal submission with explicit placeholders', async (body, phone, email) => {
    const fetchMock = vi.fn(async (...args: [string, RequestInit]) => {
      void args
      return new Response(null, { status: 204 })
    })
    vi.stubGlobal('fetch', fetchMock)
    const response = await POST({ request: request(body) } as any)
    expect(response.status).toBe(200)
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit
    expect(JSON.parse(options.body as string)).toMatchObject({
      name: '未填写',
      message: '未填写',
      country_or_region: '未填写',
      phone,
      email,
      notification_status: 'pending',
    })
  })

  it('rejects a message over the shared 1100-character limit before storage', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const response = await POST({
      request: request({ ...validLead, message: 'x'.repeat(1101) }),
    } as any)

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toEqual({
      error: '需求描述不能超过1100个字符',
      code: 'validation_failed',
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
