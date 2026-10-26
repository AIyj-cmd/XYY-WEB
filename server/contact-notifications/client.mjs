const TIMEOUT_MS = 10_000

export const LEAD_FIELDS = [
  'id',
  'name',
  'phone',
  'company',
  'email',
  'service',
  'message',
  'country_or_region',
  'notification_status',
  'notification_attempts',
  'notification_next_attempt_at',
  'notification_started_at',
]

export function notificationError(code) {
  return Object.assign(new Error(code), { code })
}

export function leadId(value) {
  const id = String(value ?? '')
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) throw notificationError('INVALID_LEAD_ID')
  return id
}

export function hasNotificationLeadData(lead) {
  const requiredText = ['name', 'message', 'country_or_region']
  const optionalText = ['company', 'email', 'service']
  return (
    requiredText.every(
      (field) =>
        Object.hasOwn(lead, field) &&
        typeof lead[field] === 'string' &&
        lead[field].trim().length > 0
    ) &&
    Object.hasOwn(lead, 'phone') &&
    typeof lead.phone === 'string' &&
    optionalText.every(
      (field) =>
        Object.hasOwn(lead, field) && (lead[field] === null || typeof lead[field] === 'string')
    )
  )
}

export function createNotificationClient(env, fetchImpl) {
  const token = env.DIRECTUS_CONTACT_WORKER_TOKEN?.trim()
  if (
    !token ||
    new globalThis.TextEncoder().encode(token).byteLength < 32 ||
    [
      env.DIRECTUS_CONTENT_TOKEN?.trim(),
      env.DIRECTUS_CONTACT_TOKEN?.trim(),
      env.DIRECTUS_NEWS_WRITE_TOKEN?.trim(),
    ].includes(token)
  ) {
    throw notificationError('NOTIFICATION_WORKER_TOKEN_INVALID')
  }
  let base
  try {
    base = new globalThis.URL(env.DIRECTUS_URL)
    const local = ['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname)
    if (
      (base.protocol !== 'https:' && !(base.protocol === 'http:' && local)) ||
      base.username ||
      base.password ||
      base.search ||
      base.hash
    )
      throw new Error()
  } catch {
    throw notificationError('NOTIFICATION_CMS_URL_INVALID')
  }
  const baseUrl = base.toString().replace(/\/+$/, '')
  async function request(method, path, body) {
    let response
    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        method,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: globalThis.AbortSignal.timeout(TIMEOUT_MS),
        redirect: 'error',
      })
    } catch {
      throw notificationError('NOTIFICATION_CMS_UNAVAILABLE')
    }
    if (!response.ok) throw notificationError(`NOTIFICATION_CMS_HTTP_${response.status}`)
    let payload
    try {
      payload = await response.json()
    } catch {
      throw notificationError('NOTIFICATION_CMS_INVALID_JSON')
    }
    if (!payload || !Object.hasOwn(payload, 'data') || payload.errors) {
      throw notificationError('NOTIFICATION_CMS_INVALID_RESPONSE')
    }
    return payload.data
  }
  return {
    async settings() {
      const settings = await request(
        'GET',
        '/items/contact_notification_settings?fields=enabled,wecom_webhook,max_attempts'
      )
      if (
        !settings ||
        Array.isArray(settings) ||
        typeof settings.enabled !== 'boolean' ||
        !Number.isInteger(settings.max_attempts) ||
        settings.max_attempts < 1 ||
        settings.max_attempts > 5
      ) {
        throw notificationError('NOTIFICATION_SETTINGS_INVALID')
      }
      return settings
    },
    async list(filter, limit = 10) {
      const params = new globalThis.URLSearchParams({
        fields: LEAD_FIELDS.join(','),
        filter: JSON.stringify(filter),
        sort: 'id',
        limit: String(limit),
      })
      const data = await request('GET', `/items/contact_leads?${params}`)
      if (
        !Array.isArray(data) ||
        data.some((row) => !row || typeof row !== 'object' || Array.isArray(row))
      ) {
        throw notificationError('NOTIFICATION_LEADS_INVALID')
      }
      return data
    },
    async read(id) {
      const row = await request(
        'GET',
        `/items/contact_leads/${leadId(id)}?fields=${LEAD_FIELDS.join(',')}`
      )
      if (!row || String(row.id) !== String(id))
        throw notificationError('NOTIFICATION_LEAD_INVALID')
      return row
    },
    async update(id, patch) {
      const fields = ['id', ...Object.keys(patch)].join(',')
      const row = await request(
        'PATCH',
        `/items/contact_leads/${leadId(id)}?fields=${fields}`,
        patch
      )
      if (
        !row ||
        String(row.id) !== String(id) ||
        row.notification_status !== patch.notification_status ||
        (patch.notification_attempts !== undefined &&
          row.notification_attempts !== patch.notification_attempts)
      ) {
        throw notificationError('NOTIFICATION_UPDATE_UNCONFIRMED')
      }
    },
  }
}
