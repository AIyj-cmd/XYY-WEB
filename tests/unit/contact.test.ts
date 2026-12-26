import { beforeEach, describe, expect, it, vi } from 'vitest'
import { randomBytes } from 'node:crypto'

import { createContactFormToken } from '@/lib/contact/form-token'
import { POST, __resetContactRateLimitForTests } from '@/pages/api/contact'

const integrationToken = randomBytes(32).toString('base64url')
const chineseLead = {
  name: '张三',
  countryOrRegion: '中国',
  phone: '+1 (555) 123-4567',
  message: '想了解仓配一体方案',
  privacyConsent: 'on',
}
function request(body: Record<string, unknown>, headers: Record<string, string> = {}) {
  const withToken =
    'formToken' in body
      ? body
      : { formToken: createContactFormToken({ now: Date.now() - 5_000 }), ...body }
  const payload = JSON.stringify(withToken)
  return new Request('https://56xyy.com/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': String(payload.length),
      Origin: 'https://56xyy.com',
      'Sec-Fetch-Site': 'same-origin',
      ...headers,
    },
    body: payload,
  })
}

function requestWithoutContentLength(
  body: Record<string, unknown>,
  headers: Record<string, string> = {}
) {
  const withToken =
    'formToken' in body
      ? body
      : { formToken: createContactFormToken({ now: Date.now() - 5_000 }), ...body }
  return new Request('https://56xyy.com/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://56xyy.com',
      'Sec-Fetch-Site': 'same-origin',
      ...headers,
    },
    body: JSON.stringify(withToken),
  })
}
describe('contact API', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.stubEnv('DIRECTUS_URL', '')
    vi.stubEnv('DIRECTUS_CONTACT_TOKEN', '')
    __resetContactRateLimitForTests()
  })

  it.each([
    ['missing number', ''],
    ['overlong number', '+1' + '2'.repeat(40)],
  ])('rejects Chinese requests with a %s', async (_label, phone) => {
    const response = await POST({
      request: request({ ...chineseLead, phone, message: '咨询' }),
    } as any)

    expect(response.status).toBe(400)
  })

  it('rejects an invalid optional email before storage', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const response = await POST({
      request: request({ ...chineseLead, email: 'not-an-email' }),
    } as any)

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toEqual({
      error: '请输入有效的邮箱地址',
      code: 'validation_failed',
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each([
    ['missing email', { email: '', phone: '' }],
    ['invalid email', { email: 'not-an-email', phone: '' }],
    ['too-short international phone', { email: 'buyer@example.com', phone: '+123' }],
    [
      'too-long international phone',
      { email: 'buyer@example.com', phone: '+44 20 7946 0958'.padEnd(41, ' ') },
    ],
  ])('rejects English enquiries with %s before storage', async (_label, fields) => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const response = await POST({
      request: request({
        name: 'Overseas buyer',
        countryOrRegion: 'United Kingdom',
        locale: 'en',
        message: 'Need an apparel fulfilment discussion.',
        privacyConsent: 'on',
        ...fields,
      }),
    } as any)

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toMatchObject({ code: 'validation_failed' })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('silently accepts honeypot submissions', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const response = await POST({
      request: request({
        name: '张三',
        phone: '+1 (555) 123-4567',
        message: '咨询',
        website: 'bot',
      }),
    } as any)

    expect(response.status).toBe(200)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('fails closed with an insufficient CMS contact token', async () => {
    vi.stubEnv('DIRECTUS_URL', 'https://directus.test')
    vi.stubEnv('DIRECTUS_CONTACT_TOKEN', 'short-contact-token')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const response = await POST({
      request: request(chineseLead),
    } as any)

    expect(response.status).toBe(503)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rejects valid leads when CMS storage is not configured', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const response = await POST({
      request: request(chineseLead),
    } as any)

    expect(response.status).toBe(503)
    await expect(response.json()).resolves.toEqual({
      error: '提交失败，请稍后重试或直接拨打客服热线',
      code: 'storage_unavailable',
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rate limits repeated submissions from the same IP', async () => {
    vi.stubEnv('DIRECTUS_URL', 'https://directus.test')
    vi.stubEnv('DIRECTUS_CONTACT_TOKEN', integrationToken)
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ data: { id: 1 } }), {
            status: 200,
          })
      )
    )
    const body = { ...chineseLead, message: '咨询' }
    let lastResponse = new Response(null)

    for (let i = 0; i < 6; i += 1) {
      lastResponse = await POST({
        request: request(body, {
          'x-forwarded-for': '198.51.100.10',
          'x-real-ip': '198.51.100.11',
        }),
        locals: { requesterIp: '203.0.113.1' },
      } as any)
    }

    expect(lastResponse.status).toBe(429)
    expect(lastResponse.headers.get('retry-after')).toBe('600')
    await expect(lastResponse.json()).resolves.toMatchObject({
      code: 'rate_limited',
      retryAfterSeconds: 600,
    })
  })

  it('rejects oversized bodies even when Content-Length is absent', async () => {
    const response = await POST({
      request: requestWithoutContentLength({ message: '测'.repeat(9000) }),
    } as any)

    expect(response.status).toBe(413)
  })

  it('does not let spoofed X-Forwarded-For prefixes evade rate limiting', async () => {
    vi.stubEnv('DIRECTUS_URL', 'https://directus.test')
    vi.stubEnv('DIRECTUS_CONTACT_TOKEN', integrationToken)
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ data: { id: 1 } }), {
            status: 200,
          })
      )
    )
    const body = { ...chineseLead, message: '咨询' }
    let lastResponse = new Response(null)

    for (let i = 0; i < 6; i += 1) {
      lastResponse = await POST({
        request: requestWithoutContentLength(body, {
          'x-forwarded-for': `198.51.100.${i}, 203.0.113.8`,
          'x-real-ip': `198.51.100.${i}`,
        }),
        locals: { requesterIp: '203.0.113.8' },
      } as any)
    }

    expect(lastResponse.status).toBe(429)
    expect(lastResponse.headers.get('retry-after')).toBe('600')
  })
})
