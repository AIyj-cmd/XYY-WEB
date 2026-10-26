import {
  CONTENT_COLLECTIONS,
  hasContentReadPermission,
  hasContactCreatePermission,
  hasAllowedContactCreateFields,
  resolveContactStorageConfig,
} from './runtime-permissions.mjs'

export async function cmsContentStatus(env = process.env) {
  const contentToken = env.DIRECTUS_CONTENT_TOKEN || ''
  if (!env.DIRECTUS_URL || !contentToken) return 'missing'

  try {
    const directusUrl = env.DIRECTUS_URL.replace(/\/+$/, '')
    const ping = await fetch(`${directusUrl}/server/ping`, {
      signal: globalThis.AbortSignal.timeout(1500),
    })
    const body = await ping.text()
    if (!ping.ok || !body.includes('pong')) return 'unreachable'

    const contentPermissionsResponse = await fetch(`${directusUrl}/permissions/me`, {
      headers: { Authorization: `Bearer ${contentToken}` },
      signal: globalThis.AbortSignal.timeout(1500),
    })

    if (!contentPermissionsResponse.ok) {
      return 'incomplete'
    }

    const contentPermissions = await contentPermissionsResponse.json()
    const canReadAllContent = CONTENT_COLLECTIONS.every((collection) =>
      hasContentReadPermission(contentPermissions, collection)
    )
    return canReadAllContent ? 'ok' : 'incomplete'
  } catch {
    return 'unreachable'
  }
}

export async function contactStorageStatus(env = process.env) {
  const config = resolveContactStorageConfig(env)
  if (!config) return 'missing'
  try {
    const response = await fetch(`${config.baseUrl}/permissions/me`, {
      headers: { Authorization: `Bearer ${config.token}` },
      redirect: 'error',
      signal: globalThis.AbortSignal.timeout(1500),
    })
    if (!response.ok) return 'unreachable'
    const payload = await response.json()
    return hasContactCreatePermission(payload) && hasAllowedContactCreateFields(payload)
      ? 'ok'
      : 'incomplete'
  } catch {
    return 'unreachable'
  }
}

export async function healthHandler(_req, res) {
  const [cmsContent, contactStorage] = await Promise.all([
    cmsContentStatus(),
    contactStorageStatus(),
  ])
  const healthy = cmsContent === 'ok' && contactStorage === 'ok'
  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    dependencies: { cmsContent, contactStorage },
  })
}
