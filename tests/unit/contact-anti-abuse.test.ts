import { beforeEach, describe, expect, it, vi } from 'vitest'

import { checkContactRequestOrigin } from '@/lib/contact/anti-abuse'
import {
  createContactFormToken,
  MAX_FORM_TOKEN_AGE_MS,
  MIN_FORM_SUBMIT_DELAY_MS,
  verifyContactFormToken,
} from '@/lib/contact/form-token'
import { POST, __resetContactRateLimitForTests } from '@/pages/api/contact'

const CONTACT_TOKEN = 'contact-create-token-32-bytes-long'

function makeRequest(
  body: Record<string, unknown>,
  headers: Record<string, string | undefined> = {},
  url = 'https://56xyy.com/api/contact'
) {
  const headerBag = new Headers({ 'Content-Type': 'application/json' })
  for (const [key, value] of Object.entries(headers)) {
    if (value !== undefined) headerBag.set(key, value)
  }
  return new Request(url, { method: 'POST', headers: headerBag, body: JSON.stringify(body) })
}

const realChineseLead = {
  name: '李明',
  countryOrRegion: '中国',
  phone: '13922184567',
  company: '广州星辰服饰有限公司',
  email: 'liming@xingchen-apparel.cn',
  service: '鞋服云仓',
  message: '日均发货3000单，想了解挂装云仓与退货质检方案。',
  privacyConsent: 'on',
}

describe('contact origin and signed form token gates', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.stubEnv('DIRECTUS_URL', 'https://directus.test')
    vi.stubEnv('DIRECTUS_CONTACT_TOKEN', CONTACT_TOKEN)
    __resetContactRateLimitForTests()
  })

  it.each([
    ['missing Origin and Referer', {}, undefined],
    ['opaque null Origin', { Origin: 'null' }, undefined],
    ['cross-origin Origin', { Origin: 'https://attacker.example' }, undefined],
    ['prefix-spoofed Origin', { Origin: 'https://56xyy.com.attacker.example' }, undefined],
    ['scheme downgrade Origin', { Origin: 'http://56xyy.com' }, { requestProtocol: 'https' }],
    [
      'cross-site Sec-Fetch-Site with matching Origin',
      { Origin: 'https://56xyy.com', 'Sec-Fetch-Site': 'cross-site' },
      undefined,
    ],
    [
      'same-site Sec-Fetch-Site with matching Origin',
      { Origin: 'https://56xyy.com', 'Sec-Fetch-Site': 'same-site' },
      undefined,
    ],
    [
      'navigate Sec-Fetch-Mode',
      {
        Origin: 'https://56xyy.com',
        'Sec-Fetch-Site': 'same-origin',
        'Sec-Fetch-Mode': 'navigate',
      },
      undefined,
    ],
    [
      'document Sec-Fetch-Dest',
      {
        Origin: 'https://56xyy.com',
        'Sec-Fetch-Site': 'same-origin',
        'Sec-Fetch-Dest': 'document',
      },
      undefined,
    ],
    ['mismatched Referer fallback', { Referer: 'https://other.example/contact' }, undefined],
  ])('rejects %s with 403 before rate limiting or storage', async (_label, headers, locals) => {
    const save = vi.fn()
    vi.stubGlobal('fetch', save)

    const response = await POST({
      request: makeRequest(
        { ...realChineseLead, formToken: createContactFormToken({ now: Date.now() - 5_000 }) },
        headers
      ),
      locals,
    } as any)

    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toMatchObject({ code: 'origin_not_allowed' })
    expect(response.headers.get('vary')).toContain('Sec-Fetch-Site')
    expect(save).not.toHaveBeenCalled()
  })

  it('accepts Nginx-proxied https requests and same-origin Referer fallback', () => {
    const proxied = makeRequest(
      realChineseLead,
      { Origin: 'https://56xyy.com', 'Sec-Fetch-Site': 'same-origin' },
      'http://56xyy.com/api/contact'
    )
    expect(checkContactRequestOrigin(proxied, { requestProtocol: 'https' })).toEqual({ ok: true })
    const refererOnly = makeRequest(realChineseLead, { Referer: 'https://56xyy.com/contact' })
    expect(checkContactRequestOrigin(refererOnly)).toEqual({ ok: true })
  })

  it('attaches Vary headers consistently even on invalid JSON 400 responses', async () => {
    const response = await POST({
      request: new Request('https://56xyy.com/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://56xyy.com',
          'Sec-Fetch-Site': 'same-origin',
          'Sec-Fetch-Dest': 'empty',
        },
        body: '{invalid-json',
      }),
    } as any)

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toMatchObject({ code: 'invalid_json' })
    expect(response.headers.get('vary')).toContain('Sec-Fetch-Dest')
  })

  it('rejects missing, forged, and tampered form tokens with 403', async () => {
    const save = vi.fn()
    vi.stubGlobal('fetch', save)
    const validToken = createContactFormToken({ now: Date.now() - 5_000 })
    const tampered = `${validToken.slice(0, -1)}${validToken.endsWith('A') ? 'B' : 'A'}`

    for (const formToken of [undefined, '', 'not-a-token', tampered]) {
      const response = await POST({
        request: makeRequest(
          { ...realChineseLead, formToken },
          { Origin: 'https://56xyy.com', 'Sec-Fetch-Site': 'same-origin' }
        ),
      } as any)
      expect(response.status).toBe(403)
      await expect(response.json()).resolves.toMatchObject({ code: 'form_token_invalid' })
    }
    expect(save).not.toHaveBeenCalled()
  })

  it('rejects submissions faster than minimum delay and validates expiry boundaries', async () => {
    const save = vi.fn()
    vi.stubGlobal('fetch', save)
    const freshToken = createContactFormToken({ now: Date.now() })

    const response = await POST({
      request: makeRequest(
        { ...realChineseLead, formToken: freshToken },
        { Origin: 'https://56xyy.com', 'Sec-Fetch-Site': 'same-origin' }
      ),
    } as any)

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toMatchObject({ code: 'submitted_too_fast' })
    expect(save).not.toHaveBeenCalled()

    const now = 1_800_000_000_000
    const expired = createContactFormToken({ now: now - MAX_FORM_TOKEN_AGE_MS - 1_000 })
    const future = createContactFormToken({ now: now + 60_000 })
    const justReady = createContactFormToken({ now: now - MIN_FORM_SUBMIT_DELAY_MS })
    expect(verifyContactFormToken(expired, { now })).toEqual({ ok: false, reason: 'expired' })
    expect(verifyContactFormToken(future, { now })).toEqual({ ok: false, reason: 'invalid' })
    expect(verifyContactFormToken(justReady, { now })).toEqual({
      ok: true,
      ageMs: MIN_FORM_SUBMIT_DELAY_MS,
    })
  })
})
