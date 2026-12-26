import type { ContactLead } from './validation'

export type OriginCheckResult =
  | { ok: true }
  | {
      ok: false
      reason:
        | 'cross_site_fetch_metadata'
        | 'invalid_fetch_mode'
        | 'invalid_fetch_dest'
        | 'unknown_expected_origin'
        | 'origin_mismatch'
        | 'referer_mismatch'
        | 'missing_origin'
    }

export type ProbeDetectionResult =
  | { suspected: false }
  | {
      suspected: true
      reason: 'injection_probe' | 'reserved_test_email' | 'placeholder_phone' | 'probe_signature'
    }

export const CONTACT_VARY_HEADERS = 'Origin, Sec-Fetch-Dest, Sec-Fetch-Mode, Sec-Fetch-Site'

const INJECTION_PATTERNS: readonly RegExp[] = [
  /\b(?:sleep|pg_sleep|benchmark)\s*\(\s*\d/i,
  /\bwaitfor\s+delay\b/i,
  /\bdbms_pipe\.receive_message\b/i,
  /\bunion\s+(?:all\s+)?select\b/i,
  /(?:['"]|\b\d+)\s*(?:or|and)\s+(?:\d+\s*=\s*\d+|['"][^'"]{1,32}['"]\s*=\s*['"][^'"]{1,32}['"]|(?:sleep|pg_sleep)\s*\()/i,
  /['"]\s*(?:or|and)\s+true\s*(?:--|#|\/\*)/i,
  /'(?:--|\s*--$|\s*\/\*)/,
  /;\s*(?:--$|\/\*)/,
  /\b(?:information_schema|@@version|extractvalue\s*\(|updatexml\s*\(|load_file\s*\()/i,
  /;\s*(?:drop|delete|truncate|alter)\s+table\b/i,
  /<\s*script\b/i,
  /<\s*(?:img|svg|iframe|body|object|embed)\b[^>]*\bon[a-z]+\s*=/i,
  /\bjavascript\s*:/i,
  /\$\{\s*jndi\s*:/i,
  /\{\{\s*\d+\s*[*+\-/]\s*\d+\s*\}\}/,
  /(?:\.\.\/){2,}|\/etc\/passwd\b|\bwin\.ini\b|\bcmd\.exe\b/i,
]

const PLACEHOLDER_TOKEN_PATTERN =
  /^(?:qa|test|qa[\s_-]*test|testing|dummy|asdf|qwerty|null|none|n\/a)$/i

const PROBE_MESSAGE_PATTERN = /\bprobe\s+connectivity\s+test\b/i

function parseStrictOrigin(value: string | null | undefined): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed || trimmed.toLowerCase() === 'null') return null
  try {
    const parsed = new URL(trimmed)
    if (parsed.origin === 'null') return null
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
    return parsed.origin
  } catch {
    return null
  }
}

export function resolveExpectedContactOrigin(
  request: Request,
  locals?: { requestProtocol?: string },
  env: Record<string, string | undefined> = process.env
): string | null {
  let requestUrl: URL
  try {
    requestUrl = new URL(request.url)
  } catch {
    return parseStrictOrigin(env.PUBLIC_SITE_URL)
  }

  if (locals?.requestProtocol === 'https' || locals?.requestProtocol === 'http') {
    return parseStrictOrigin(`${locals.requestProtocol}://${requestUrl.host}`)
  }

  const configuredOrigin = parseStrictOrigin(env.PUBLIC_SITE_URL)
  if (configuredOrigin) {
    const configuredUrl = new URL(configuredOrigin)
    if (configuredUrl.hostname.toLowerCase() === requestUrl.hostname.toLowerCase()) {
      return configuredOrigin
    }
  }

  return parseStrictOrigin(requestUrl.origin)
}

export function checkContactRequestOrigin(
  request: Request,
  locals?: { requestProtocol?: string },
  env: Record<string, string | undefined> = process.env
): OriginCheckResult {
  const fetchSite = request.headers.get('sec-fetch-site')?.trim().toLowerCase()
  if (fetchSite && fetchSite !== 'same-origin') {
    return { ok: false, reason: 'cross_site_fetch_metadata' }
  }

  const fetchMode = request.headers.get('sec-fetch-mode')?.trim().toLowerCase()
  if (fetchMode && !['cors', 'same-origin'].includes(fetchMode)) {
    return { ok: false, reason: 'invalid_fetch_mode' }
  }

  const fetchDest = request.headers.get('sec-fetch-dest')?.trim().toLowerCase()
  if (fetchDest && fetchDest !== 'empty') {
    return { ok: false, reason: 'invalid_fetch_dest' }
  }

  const expectedOrigin = resolveExpectedContactOrigin(request, locals, env)
  if (!expectedOrigin) {
    return { ok: false, reason: 'unknown_expected_origin' }
  }

  const rawOrigin = request.headers.get('origin')
  if (rawOrigin !== null) {
    const candidateOrigin = parseStrictOrigin(rawOrigin)
    if (!candidateOrigin || candidateOrigin !== expectedOrigin) {
      return { ok: false, reason: 'origin_mismatch' }
    }
    return { ok: true }
  }

  const rawReferer = request.headers.get('referer')
  if (rawReferer !== null) {
    const refererOrigin = parseStrictOrigin(rawReferer)
    if (!refererOrigin || refererOrigin !== expectedOrigin) {
      return { ok: false, reason: 'referer_mismatch' }
    }
    return { ok: true }
  }

  return { ok: false, reason: 'missing_origin' }
}

export function isReservedTestEmail(email: string | null | undefined): boolean {
  if (!email) return false
  const atIndex = email.lastIndexOf('@')
  if (atIndex <= 0 || atIndex === email.length - 1) return false
  const domain = email
    .slice(atIndex + 1)
    .trim()
    .toLowerCase()
  if (!domain) return false
  return (
    domain === 'localhost' ||
    /^(?:.+\.)?example\.(?:com|org|net|edu)$/.test(domain) ||
    /\.(?:example|test|invalid|localhost)$/.test(domain)
  )
}

export function isPlaceholderPhone(phone: string | null | undefined): boolean {
  if (!phone) return false
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 7) return false
  const localMainland = digits.length === 13 && digits.startsWith('861') ? digits.slice(2) : digits
  if (localMainland === '13800138000') return true
  if (/0{7,}/.test(digits)) return true
  if (/(\d)\1{7,}/.test(digits)) return true
  if (/(?:01234567|12345678|87654321|98765432)/.test(digits)) return true
  return false
}

export function detectContactProbe(
  lead: ContactLead,
  rawBody?: Record<string, unknown>
): ProbeDetectionResult {
  const inspectedValues = [
    lead.name,
    lead.countryOrRegion,
    lead.phone,
    lead.company,
    lead.email,
    lead.service,
    lead.message,
    typeof rawBody?.notes === 'string' ? rawBody.notes : null,
    typeof rawBody?.contact === 'string' ? rawBody.contact : null,
  ].filter((value): value is string => typeof value === 'string' && value.trim().length > 0)

  for (const value of inspectedValues) {
    if (INJECTION_PATTERNS.some((pattern) => pattern.test(value))) {
      return { suspected: true, reason: 'injection_probe' }
    }
  }

  if (isReservedTestEmail(lead.email)) {
    return { suspected: true, reason: 'reserved_test_email' }
  }

  if (isPlaceholderPhone(lead.phone)) {
    return { suspected: true, reason: 'placeholder_phone' }
  }

  if (PROBE_MESSAGE_PATTERN.test(lead.message)) {
    return { suspected: true, reason: 'probe_signature' }
  }

  const placeholderFieldCount = [lead.name, lead.company, lead.countryOrRegion, lead.service]
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
    .filter((value) => PLACEHOLDER_TOKEN_PATTERN.test(value.trim())).length
  if (placeholderFieldCount >= 3) {
    return { suspected: true, reason: 'probe_signature' }
  }

  return { suspected: false }
}
