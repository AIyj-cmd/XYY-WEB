import { describe, expect, it, vi } from 'vitest'
import { createContactNotificationWorker } from '../../server/contact-notifications.mjs'

const webhook = 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=test-key'
const env = {
  DIRECTUS_URL: 'http://127.0.0.1:8055',
  DIRECTUS_CONTACT_WORKER_TOKEN: 'worker-only-token-at-least-32-bytes-long',
}
const row = (id = 1, extra = {}) => ({
  id,
  name: '张先生',
  phone: '+44 1234567890',
  company: '测试公司',
  email: 'person@example.test',
  country_or_region: '英国',
  service: '鞋服仓配',
  message: '需要跨境配送',
  notification_status: 'pending',
  notification_attempts: 0,
  notification_next_attempt_at: null,
  ...extra,
})

function harness(options: any = {}) {
  let clock = Date.parse('2026-10-26T10:00:00Z')
  const rows = options.rows || [row()]
  const settings = { enabled: true, wecom_webhook: webhook, max_attempts: 3, ...options.settings }
  const events: any[] = []
  const outcomes = [...(options.outcomes || [{ errcode: 0 }])]
  const fetchImpl = vi.fn(async (input: any, init: any = {}) => {
    const url = new URL(input)
    if (url.hostname === 'qyapi.weixin.qq.com') {
      events.push({ send: JSON.parse(init.body), time: clock, init })
      const outcome = outcomes.shift() ?? { errcode: 0 }
      if (outcome instanceof Error) throw outcome
      return outcome instanceof Response ? outcome : Response.json(outcome)
    }
    expect(url.origin).toBe('http://127.0.0.1:8055')
    expect(init.redirect).toBe('error')
    if (url.pathname.endsWith('/contact_notification_settings')) {
      return options.settingsResponse || Response.json({ data: settings })
    }
    if (url.pathname === '/items/contact_leads') {
      const filter = JSON.parse(url.searchParams.get('filter') || '{}')
      const recovery = filter.notification_status?._eq === 'sending'
      return Response.json({
        data: rows.filter((lead: any) =>
          recovery
            ? lead.notification_status === 'sending'
            : ['pending', 'retry_wait'].includes(lead.notification_status) &&
              (!settings.enabled ||
                lead.notification_status === 'pending' ||
                Date.parse(lead.notification_next_attempt_at) <= clock)
        ),
      })
    }
    const lead = rows.find((lead: any) => String(lead.id) === url.pathname.split('/').at(-1))
    if (init.method === 'PATCH') {
      if (options.failClaim && JSON.parse(init.body).notification_status === 'sending')
        return new Response('', { status: 503 })
      Object.assign(lead, JSON.parse(init.body))
      events.push({ patch: JSON.parse(init.body) })
    }
    return Response.json({ data: lead })
  })
  const sleep = vi.fn(async (ms: number) => {
    clock += ms
  })
  const worker = createContactNotificationWorker({ env, fetchImpl, now: () => clock, sleep })
  return {
    worker,
    rows,
    settings,
    events,
    fetchImpl,
    sleep,
    advance: (ms: number) => {
      clock += ms
    },
  }
}

describe('durable CMS contact notification worker', () => {
  it('persists sending before the webhook and marks only confirmed delivery sent', async () => {
    const h = harness()
    await h.worker.runOnce()
    expect(h.events[0].patch.notification_status).toBe('sending')
    expect(h.events[1].send.markdown.content).toContain('+44 1234567890')
    expect(h.events[1].send.markdown.content).toContain('国家或地区：英国')
    expect(h.events[1].send.markdown.content).toContain('/cms/admin/content/contact_leads/1')
    expect(h.events[1].init.redirect).toBe('error')
    expect(h.rows[0]).toMatchObject({ notification_status: 'sent', notification_attempts: 1 })
  })

  it('suppresses disabled notifications including delayed retries, without replay after enabling', async () => {
    const h = harness({
      settings: { enabled: false, wecom_webhook: '' },
      rows: [
        row(),
        row(2, {
          notification_status: 'retry_wait',
          notification_next_attempt_at: '2030-01-01T00:00:00Z',
        }),
      ],
    })
    await h.worker.runOnce()
    expect(h.rows.every((lead: any) => lead.notification_status === 'suppressed')).toBe(true)
    h.settings.enabled = true
    h.settings.wecom_webhook = webhook
    await h.worker.runOnce()
    expect(h.events.some((event) => event.send)).toBe(false)
  })

  it('keeps uncertain network results terminal until an operator explicitly resets pending', async () => {
    const h = harness({ outcomes: [new Error(`private ${webhook}`)] })
    await h.worker.runOnce()
    await h.worker.runOnce()
    expect(h.rows[0]).toMatchObject({
      notification_status: 'unknown',
      notification_last_error: 'WECOM_DELIVERY_UNKNOWN',
    })
    expect(h.events.filter((event) => event.send)).toHaveLength(1)
    expect(JSON.stringify(h.rows)).not.toContain('test-key')
    h.rows[0].notification_status = 'pending'
    await h.worker.runOnce()
    expect(h.rows[0]).toMatchObject({ notification_status: 'sent', notification_attempts: 1 })
  })

  it.each([new Response('bad', { status: 502 }), new Response('bad'), { ok: true }])(
    'never retries an ambiguous response',
    async (response) => {
      const h = harness({ outcomes: [response] })
      await h.worker.runOnce()
      expect(h.rows[0].notification_status).toBe('unknown')
      await h.worker.runOnce()
      expect(h.events.filter((event) => event.send)).toHaveLength(1)
    }
  )

  it('backs off explicit rate-limit rejection and stops at the configured attempt limit', async () => {
    const h = harness({
      settings: { max_attempts: 2 },
      outcomes: [{ errcode: 45009 }, { errcode: 45009 }],
    })
    await h.worker.runOnce()
    expect(h.rows[0]).toMatchObject({ notification_status: 'retry_wait', notification_attempts: 1 })
    await h.worker.runOnce()
    expect(h.events.filter((event) => event.send)).toHaveLength(1)
    h.advance(60_001)
    await h.worker.runOnce()
    expect(h.rows[0]).toMatchObject({
      notification_status: 'failed',
      notification_attempts: 2,
      notification_last_error: 'RETRY_LIMIT_REACHED',
    })
  })

  it('records rejected credentials without storing the upstream message or key', async () => {
    const h = harness({ outcomes: [{ errcode: 40014, errmsg: webhook }] })
    await h.worker.runOnce()
    expect(h.rows[0]).toMatchObject({
      notification_status: 'failed',
      notification_last_error: 'WECOM_REJECTED',
    })
    expect(JSON.stringify(h.rows)).not.toContain('test-key')
  })

  it('recovers interrupted sending as unknown without sending, preserving old null-state leads', async () => {
    const h = harness({
      rows: [row(1, { notification_status: 'sending' }), row(2, { notification_status: null })],
    })
    expect(await h.worker.recoverSending()).toBe(1)
    await h.worker.runOnce()
    expect(h.rows[0].notification_status).toBe('unknown')
    expect(h.rows[1].notification_status).toBeNull()
    expect(h.events.some((event) => event.send)).toBe(false)
  })

  it('does not send if durable claim persistence fails', async () => {
    const h = harness({ failClaim: true })
    await expect(h.worker.runOnce()).rejects.toThrow('NOTIFICATION_CMS_HTTP_503')
    expect(h.events.some((event) => event.send)).toBe(false)
  })

  it('enforces spacing across batches and rejects simultaneous batch runs', async () => {
    const h = harness({ rows: [row(), row(2)] })
    const run = h.worker.runOnce()
    await expect(h.worker.runOnce()).rejects.toThrow('NOTIFICATION_WORKER_ALREADY_RUNNING')
    await run
    h.rows.push(row(3))
    await h.worker.runOnce()
    const times = h.events.filter((event) => event.send).map((event) => event.time)
    expect(times[1] - times[0]).toBeGreaterThanOrEqual(3100)
    expect(times[2] - times[1]).toBeGreaterThanOrEqual(3100)
  })

  it('rejects missing settings without false defaults or upstream exception disclosure', async () => {
    const h = harness({ settingsResponse: Response.json({ data: null }) })
    await expect(h.worker.runOnce()).rejects.toThrow('NOTIFICATION_SETTINGS_INVALID')
    expect(h.events).toHaveLength(0)
    expect(() =>
      createContactNotificationWorker({
        env: { ...env, DIRECTUS_CONTENT_TOKEN: env.DIRECTUS_CONTACT_WORKER_TOKEN },
      })
    ).toThrow('NOTIFICATION_WORKER_TOKEN_INVALID')
  })
})
