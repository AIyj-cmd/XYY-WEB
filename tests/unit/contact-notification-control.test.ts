import { describe, expect, it } from 'vitest'
import { createContactNotificationWorker } from '../../server/contact-notifications.mjs'

const env = {
  DIRECTUS_URL: 'http://127.0.0.1:8055',
  DIRECTUS_CONTACT_WORKER_TOKEN: 'dedicated-worker-token-more-than-32-bytes',
}
const webhook = (key: string) => `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=${key}`

function setup() {
  let stopped = false
  let clock = Date.parse('2026-10-26T10:00:00Z')
  const settings = { enabled: true, wecom_webhook: webhook('first-group'), max_attempts: 3 }
  const rows: Record<string, unknown>[] = [1, 2].map((id) => ({
    id,
    name: '测试',
    phone: '+44 1234567890',
    country_or_region: '英国',
    message: '配送需求',
    company: null,
    email: null,
    service: null,
    notification_status: 'pending',
    notification_attempts: 0,
  }))
  const destinations: string[] = []
  let afterSend = () => {}
  const fetchImpl = async (input: any, init: any = {}) => {
    const url = new URL(input)
    if (url.hostname === 'qyapi.weixin.qq.com') {
      destinations.push(url.toString())
      afterSend()
      return Response.json({ errcode: 0 })
    }
    expect(url.origin).toBe('http://127.0.0.1:8055')
    if (url.pathname.endsWith('/contact_notification_settings'))
      return Response.json({ data: settings })
    if (url.pathname === '/items/contact_leads') return Response.json({ data: rows })
    const row = rows.find((lead) => String(lead.id) === url.pathname.split('/').at(-1))
    if (init.method === 'PATCH') Object.assign(row!, JSON.parse(init.body))
    return Response.json({ data: row })
  }
  const worker = createContactNotificationWorker({
    env,
    fetchImpl,
    now: () => clock,
    sleep: async (ms) => {
      clock += ms
    },
    shouldStop: () => stopped,
  })
  return {
    worker,
    settings,
    rows,
    destinations,
    stop: () => {
      stopped = true
    },
    setAfterSend: (callback: () => void) => {
      afterSend = callback
    },
  }
}

describe('current CMS control and worker shutdown', () => {
  it.each(['name', 'message', 'country_or_region', 'phone', 'company', 'email', 'service'])(
    'fails a record missing %s and continues sending the next complete record',
    async (field) => {
      const h = setup()
      delete h.rows[0][field]
      await h.worker.runOnce()
      expect(h.rows[0]).toMatchObject({
        notification_status: 'failed',
        notification_last_error: 'NOTIFICATION_LEAD_DATA_INVALID',
      })
      expect(h.rows[1].notification_status).toBe('sent')
      expect(h.destinations).toHaveLength(1)
    }
  )

  it.each([
    ['name', '  '],
    ['message', 123],
    ['country_or_region', ''],
    ['phone', null],
    ['company', {}],
    ['email', []],
    ['service', false],
  ] as const)('fails invalid %s data without disclosing its content', async (field, value) => {
    const h = setup()
    h.rows[0][field] = value
    await h.worker.runOnce()
    expect(h.rows[0]).toMatchObject({
      notification_status: 'failed',
      notification_last_error: 'NOTIFICATION_LEAD_DATA_INVALID',
    })
    expect(h.rows[1].notification_status).toBe('sent')
    expect(h.destinations).toHaveLength(1)
  })

  it('accepts an English enquiry with an empty phone and nullable optional fields', async () => {
    const h = setup()
    h.rows[0].phone = ''
    h.rows[0].email = 'contact@example.test'
    await h.worker.runOnce()
    expect(h.rows[0].notification_status).toBe('sent')
    expect(h.destinations).toHaveLength(2)
  })

  it('still suppresses incomplete records when notifications are disabled', async () => {
    const h = setup()
    h.settings.enabled = false
    delete h.rows[0].name
    await h.worker.runOnce()
    expect(h.rows[0].notification_status).toBe('suppressed')
    expect(h.destinations).toHaveLength(0)
  })

  it('uses a changed group for the next item in the same batch', async () => {
    const h = setup()
    h.setAfterSend(() => {
      h.settings.wecom_webhook = webhook('second-group')
    })
    await h.worker.runOnce()
    expect(h.destinations).toEqual([webhook('first-group'), webhook('second-group')])
  })

  it('honors disabling during a batch and suppresses the next lead', async () => {
    const h = setup()
    h.setAfterSend(() => {
      h.settings.enabled = false
    })
    await h.worker.runOnce()
    expect(h.destinations).toHaveLength(1)
    expect(h.rows.map((row) => row.notification_status)).toEqual(['sent', 'suppressed'])
  })

  it('records invalid webhook configuration in CMS without requesting that destination', async () => {
    const h = setup()
    h.settings.wecom_webhook = 'https://private.invalid/?secret=do-not-log'
    await h.worker.runOnce()
    expect(h.destinations).toEqual([])
    expect(h.rows[0]).toMatchObject({
      notification_status: 'failed',
      notification_last_error: 'WECOM_WEBHOOK_INVALID',
    })
    expect(JSON.stringify(h.rows)).not.toContain('do-not-log')
  })

  it('finishes the in-flight receipt and does not start another send after shutdown', async () => {
    const h = setup()
    h.setAfterSend(h.stop)
    await h.worker.runOnce()
    expect(h.destinations).toHaveLength(1)
    expect(h.rows.map((row) => row.notification_status)).toEqual(['sent', 'pending'])
  })

  it.each(['DIRECTUS_CONTENT_TOKEN', 'DIRECTUS_CONTACT_TOKEN', 'DIRECTUS_NEWS_WRITE_TOKEN'])(
    'rejects reuse of %s',
    (key) => {
      expect(() =>
        createContactNotificationWorker({
          env: { ...env, [key]: env.DIRECTUS_CONTACT_WORKER_TOKEN },
        })
      ).toThrow('NOTIFICATION_WORKER_TOKEN_INVALID')
    }
  )

  it('rejects a weak worker token and unsafe CMS origins before network access', () => {
    expect(() =>
      createContactNotificationWorker({ env: { ...env, DIRECTUS_CONTACT_WORKER_TOKEN: 'short' } })
    ).toThrow('NOTIFICATION_WORKER_TOKEN_INVALID')
    for (const url of [
      'http://external.invalid',
      'https://user:password@example.test',
      'https://example.test?token=secret',
    ]) {
      expect(() => createContactNotificationWorker({ env: { ...env, DIRECTUS_URL: url } })).toThrow(
        'NOTIFICATION_CMS_URL_INVALID'
      )
    }
  })
})
