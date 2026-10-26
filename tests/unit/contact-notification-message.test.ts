import { describe, expect, it } from 'vitest'
import {
  contactNotificationMessage,
  validateWecomWebhook,
} from '../../server/contact-notifications/message.mjs'

const webhook = 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=test-key'
const env = {}
const row = (id: number, extra: Record<string, unknown>) => ({
  id,
  phone: '+44 1234567890',
  email: 'person@example.test',
  ...extra,
})

describe('notification message boundaries', () => {
  it.each([
    'http://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=x',
    'https://evil.test/cgi-bin/webhook/send?key=x',
    `${webhook}&key=second`,
    `${webhook}&extra=x`,
    `${webhook}#fragment`,
    'https://user@qyapi.weixin.qq.com/cgi-bin/webhook/send?key=x',
  ])('rejects unsafe webhook %s', (url) => {
    expect(() => validateWecomWebhook(url)).toThrow('WECOM_WEBHOOK_INVALID')
  })

  it.each(['127.0.0.1', 'localhost', '[::1]'])(
    'uses the explicitly configured development CMS on loopback %s',
    (host) => {
      const base = `http://${host}:8055`
      const content = contactNotificationMessage(row(42, { message: '本地询盘' }), {
        NODE_ENV: 'development',
        CONTACT_CMS_PUBLIC_URL: base,
      }).markdown.content
      expect(content).toContain(`${base}/admin/content/contact_leads/42`)
      expect(content).not.toContain('56xyy.com')
    }
  )

  it.each([
    ['development', 'http://cms.example.test:8055'],
    ['development', 'http://localhost.example.test:8055'],
    ['production', 'http://127.0.0.1:8055'],
    [undefined, 'http://127.0.0.1:8055'],
    ['development', 'http://secret@127.0.0.1:8055'],
    ['development', 'http://127.0.0.1:8055?token=x'],
    ['development', 'http://127.0.0.1:8055#fragment'],
  ])('rejects an unsafe CMS URL for mode %s: %s', (mode, url) => {
    expect(() =>
      contactNotificationMessage(row(42, { message: '本地询盘' }), {
        NODE_ENV: mode,
        CONTACT_CMS_PUBLIC_URL: url,
      })
    ).toThrow('NOTIFICATION_CMS_PUBLIC_URL_INVALID')
  })

  it('bounds UTF-8, keeps contacts and link, and prevents input mentioning everyone or creating links', () => {
    const lead = row(123, {
      name: '<@all> [欺骗](https://evil.test)',
      company: '司'.repeat(120),
      country_or_region: '国'.repeat(80),
      service: '服'.repeat(80),
      message: '需'.repeat(1100),
    })
    const content = contactNotificationMessage(lead, env).markdown.content
    expect(new TextEncoder().encode(content).byteLength).toBeLessThanOrEqual(4096)
    expect(content).not.toContain('<@all>')
    expect(content).not.toContain('[欺骗](https://evil.test)')
    expect(content).toContain('已截取')
    expect(content).toContain('+44 1234567890')
    expect(content).toContain('/contact_leads/123')
    expect(() =>
      contactNotificationMessage(lead, { CONTACT_CMS_PUBLIC_URL: 'https://secret@evil.test' })
    ).toThrow('NOTIFICATION_CMS_PUBLIC_URL_INVALID')
  })
})
