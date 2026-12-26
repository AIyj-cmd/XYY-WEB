import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createContactFormToken } from '@/lib/contact/form-token'
import { POST, __resetContactRateLimitForTests } from '@/pages/api/contact'
import { createContactNotificationWorker } from '../../server/contact-notifications.mjs'

const writerToken = 'independent-writer-'.repeat(3)
const workerToken = 'independent-worker-'.repeat(3)
const webhook = 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=independent-fixture'
const env = {
  DIRECTUS_URL: 'http://127.0.0.1:8055',
  DIRECTUS_CONTACT_TOKEN: writerToken,
  DIRECTUS_CONTACT_WORKER_TOKEN: workerToken,
  DIRECTUS_CONTENT_TOKEN: 'independent-content-'.repeat(3),
  CONTACT_CMS_PUBLIC_URL: 'https://example.test/cms',
}
const enquiry = {
  name: 'Overseas buyer',
  countryOrRegion: 'United Kingdom',
  locale: 'en',
  phone: '',
  email: 'buyer@urbanthread.co',
  company: 'Test apparel',
  service: '跨境云仓',
  message: 'Arrange an apparel fulfilment consultation.',
  privacyConsent: 'on',
}

function matches(row: Record<string, any>, filter: Record<string, any>): boolean {
  return Object.entries(filter).every(([key, value]) => {
    if (key === '_or') return value.some((part: any) => matches(row, part))
    if (key === '_and') return value.every((part: any) => matches(row, part))
    if ('_eq' in value) return row[key] === value._eq
    if ('_in' in value) return value._in.includes(row[key])
    if ('_lte' in value) return row[key] != null && row[key] <= value._lte
    throw new Error('Unexpected filter in independent fixture')
  })
}

function pipeline() {
  const rows: Record<string, any>[] = []
  const messages: any[] = []
  const settings = { enabled: true, wecom_webhook: webhook, max_attempts: 3 }
  const control = { storageFails: false, deliveryFails: false, omitBusinessFieldsForId: 0 }
  const fetchImpl = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input))
    expect(init?.redirect).toBe('error')
    if (url.origin === 'https://qyapi.weixin.qq.com') {
      expect(url.toString()).toBe(webhook)
      expect(init?.method).toBe('POST')
      messages.push(JSON.parse(String(init?.body)))
      if (control.deliveryFails) throw new TypeError('fixture connection lost')
      return Response.json({ errcode: 0, errmsg: 'ok' })
    }
    expect(url.origin).toBe(env.DIRECTUS_URL)
    const authorization = new Headers(init?.headers).get('Authorization')
    if (init?.method === 'POST') {
      expect(url.pathname).toBe('/items/contact_leads')
      expect(authorization).toBe(`Bearer ${writerToken}`)
      if (control.storageFails) return Response.json({ errors: [{}] }, { status: 503 })
      rows.push({ id: rows.length + 1, ...JSON.parse(String(init.body)) })
      return new Response(null, { status: 204 })
    }
    expect(authorization).toBe(`Bearer ${workerToken}`)
    if (url.pathname === '/items/contact_notification_settings') {
      return Response.json({ data: settings })
    }
    if (url.pathname === '/items/contact_leads') {
      const filter = JSON.parse(url.searchParams.get('filter') || '{}')
      return Response.json({ data: rows.filter((row) => matches(row, filter)) })
    }
    const row = rows.find((item) => String(item.id) === url.pathname.split('/').at(-1))
    expect(row).toBeDefined()
    if (init?.method === 'PATCH') Object.assign(row!, JSON.parse(String(init.body)))
    if (init?.method === 'GET' && row!.id === control.omitBusinessFieldsForId) {
      return Response.json({
        data: Object.fromEntries(
          Object.entries(row!).filter(([key]) => key === 'id' || key.startsWith('notification_'))
        ),
      })
    }
    return Response.json({ data: row })
  })
  vi.stubGlobal('fetch', fetchImpl)
  const worker = createContactNotificationWorker({ env, fetchImpl })
  async function submit(extra: Record<string, unknown> = {}) {
    return POST({
      request: new Request('https://example.test/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://example.test',
          'Sec-Fetch-Site': 'same-origin',
        },
        body: JSON.stringify({
          formToken: createContactFormToken({ now: Date.now() - 5_000, env }),
          ...enquiry,
          ...extra,
        }),
      }),
    } as any)
  }
  return { rows, messages, settings, control, worker, submit }
}

describe('independent contact API → CMS → group notification pipeline', () => {
  beforeEach(() => {
    for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value)
    __resetContactRateLimitForTests()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('persists full validated data before sending and ignores caller-controlled notification fields', async () => {
    const fixture = pipeline()
    const longMessage = '测试完整需求'.repeat(180)
    const result = await fixture.submit({
      message: longMessage,
      notification_status: 'sent',
      wecom_webhook: 'https://attacker.invalid/hook',
    })
    expect(result.status).toBe(200)
    await expect(result.json()).resolves.toEqual({ success: true })
    expect(fixture.messages).toHaveLength(0)
    expect(fixture.rows[0]).toEqual({
      id: 1,
      name: enquiry.name,
      phone: '',
      email: enquiry.email,
      company: enquiry.company,
      service: enquiry.service,
      message: longMessage,
      country_or_region: enquiry.countryOrRegion,
      source: 'website',
      notification_status: 'pending',
      notification_attempts: 0,
    })
    await fixture.worker.runOnce()
    expect(fixture.rows[0].notification_status).toBe('sent')
    expect(fixture.rows[0].message).toBe(longMessage)
    expect(fixture.messages).toHaveLength(1)
    const content = fixture.messages[0].markdown.content
    expect(Buffer.byteLength(content, 'utf8')).toBeLessThanOrEqual(4096)
    expect(content).toContain('/cms/admin/content/contact_leads/1')
    await fixture.worker.runOnce()
    expect(fixture.messages).toHaveLength(1)
  })

  it('suppresses a saved enquiry while disabled and never replays suppressed or historical null rows', async () => {
    const fixture = pipeline()
    fixture.settings.enabled = false
    fixture.rows.push({ id: 1, notification_status: null, message: 'historical record' })
    expect((await fixture.submit()).status).toBe(200)
    await fixture.worker.runOnce()
    expect(fixture.rows[0].notification_status).toBeNull()
    expect(fixture.rows[1].notification_status).toBe('suppressed')
    fixture.settings.enabled = true
    await fixture.worker.runOnce()
    expect(fixture.messages).toHaveLength(0)
  })

  it('returns storage failure without creating a task or attempting notification', async () => {
    const fixture = pipeline()
    fixture.control.storageFails = true
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const result = await fixture.submit()
    expect(result.status).toBe(503)
    await fixture.worker.runOnce()
    expect(fixture.rows).toHaveLength(0)
    expect(fixture.messages).toHaveLength(0)
  })

  it('fails a CMS response missing business fields without sending a blank notification', async () => {
    const fixture = pipeline()
    expect((await fixture.submit()).status).toBe(200)
    fixture.control.omitBusinessFieldsForId = 1
    await fixture.worker.runOnce()
    expect(fixture.rows[0].notification_status).toBe('failed')
    expect(fixture.rows[0].notification_last_error).toBe('NOTIFICATION_LEAD_DATA_INVALID')
    expect(fixture.rows[0].message).toBe(enquiry.message)
    expect(fixture.messages).toHaveLength(0)
    expect((await fixture.submit({ name: 'Second buyer' })).status).toBe(200)
    await fixture.worker.runOnce()
    expect(fixture.rows[1].notification_status).toBe('sent')
    expect(fixture.messages).toHaveLength(1)
    expect(fixture.messages[0].markdown.content).toContain('Second buyer')
  })

  it('keeps saved enquiries after uncertain delivery and waits for explicit CMS retry', async () => {
    const fixture = pipeline()
    expect((await fixture.submit()).status).toBe(200)
    fixture.control.deliveryFails = true
    await fixture.worker.runOnce()
    expect(fixture.rows[0].notification_status).toBe('unknown')
    await fixture.worker.runOnce()
    expect(fixture.messages).toHaveLength(1)
    expect(fixture.rows[0].email).toBe(enquiry.email)
    fixture.rows[0].notification_status = 'pending'
    fixture.control.deliveryFails = false
    const restartedWorker = createContactNotificationWorker({ env, fetchImpl: fetch })
    await restartedWorker.runOnce()
    expect(fixture.rows[0].notification_status).toBe('sent')
    expect(fixture.rows[0].notification_attempts).toBe(1)
    expect(fixture.messages).toHaveLength(2)
  })
})
