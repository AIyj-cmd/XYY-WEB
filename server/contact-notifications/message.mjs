import { leadId, notificationError } from './client.mjs'

export function validateWecomWebhook(raw) {
  try {
    const url = new globalThis.URL(raw)
    const keys = [...url.searchParams.keys()]
    if (
      url.protocol !== 'https:' ||
      url.hostname !== 'qyapi.weixin.qq.com' ||
      url.port ||
      url.pathname !== '/cgi-bin/webhook/send' ||
      url.username ||
      url.password ||
      url.hash ||
      keys.length !== 1 ||
      keys[0] !== 'key' ||
      !/^[a-zA-Z0-9_-]{1,256}$/.test(url.searchParams.get('key') || '')
    ) {
      throw new Error()
    }
    return url.toString()
  } catch {
    throw notificationError('WECOM_WEBHOOK_INVALID')
  }
}

function clean(value, maxLength = 120) {
  return (
    Array.from(typeof value === 'string' ? value : '')
      .slice(0, maxLength)
      .join('')
      .replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ')
      .replace(/[<>]/g, (character) => (character === '<' ? '＜' : '＞'))
      .replace(/[\\`*_{}[\]()#+.!|~>-]/g, '\\$&') || '未填写'
  )
}

function cmsLeadUrl(env, id) {
  try {
    const url = new globalThis.URL(env.CONTACT_CMS_PUBLIC_URL || 'https://56xyy.com/cms')
    const localDevelopmentUrl =
      env.NODE_ENV === 'development' &&
      url.protocol === 'http:' &&
      ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
    if (
      (url.protocol !== 'https:' && !localDevelopmentUrl) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    )
      throw new Error()
    url.pathname = `${url.pathname.replace(/\/+$/, '')}/admin/content/contact_leads/${leadId(id)}`
    return url.toString().replace(/[()]/g, (character) => (character === '(' ? '%28' : '%29'))
  } catch {
    throw notificationError('NOTIFICATION_CMS_PUBLIC_URL_INVALID')
  }
}

export function contactNotificationMessage(lead, env) {
  const heading = [
    '## 官网新询盘',
    `姓名：${clean(lead.name, 80)}`,
    `国家或地区：${clean(lead.country_or_region, 80)}`,
    `电话：${clean(lead.phone, 40)}`,
    `公司：${clean(lead.company)}`,
    `邮箱：${clean(lead.email)}`,
    `咨询服务：${clean(lead.service, 80)}`,
    '需求描述：',
  ].join('\n')
  const footer = `\n[查看完整询盘](${cmsLeadUrl(env, lead.id)})`
  const message = clean(lead.message, 1100)
  const encoder = new globalThis.TextEncoder()
  const budget = 4096 - encoder.encode(heading + '\n' + footer).byteLength
  if (budget < 60) throw notificationError('NOTIFICATION_MESSAGE_METADATA_TOO_LONG')
  let excerpt = message
  if (encoder.encode(message).byteLength > budget) {
    const suffix = '…（已截取，请查看完整询盘）'
    const available = budget - encoder.encode(suffix).byteLength
    let bytes = 0
    excerpt = ''
    for (const character of message) {
      const length = encoder.encode(character).byteLength
      if (bytes + length > available) break
      excerpt += character
      bytes += length
    }
    // Do not leave an escape that changes the truncation marker's presentation.
    excerpt = excerpt.replace(/\\+$/, '') + suffix
  }
  return { msgtype: 'markdown', markdown: { content: `${heading}\n${excerpt}${footer}` } }
}

export async function sendWecomNotification(webhook, message, fetchImpl) {
  let response
  let payload
  try {
    response = await fetchImpl(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
      signal: globalThis.AbortSignal.timeout(10_000),
      redirect: 'error',
    })
    if (response.status >= 500) return { status: 'unknown', code: 'WECOM_HTTP_UNKNOWN' }
    if (response.status === 429) return { status: 'retry_wait', code: 'WECOM_RATE_LIMITED' }
    if (!response.ok) return { status: 'failed', code: 'WECOM_HTTP_REJECTED' }
    payload = await response.json()
  } catch {
    return { status: 'unknown', code: 'WECOM_DELIVERY_UNKNOWN' }
  }
  if (!payload || !Number.isInteger(payload.errcode))
    return { status: 'unknown', code: 'WECOM_RESPONSE_UNKNOWN' }
  if (payload.errcode === 0) return { status: 'sent', code: null }
  if (payload.errcode === 45009 || payload.errcode === -1)
    return { status: 'retry_wait', code: 'WECOM_RETRYABLE_REJECTION' }
  return { status: 'failed', code: 'WECOM_REJECTED' }
}
