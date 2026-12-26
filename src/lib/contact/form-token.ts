import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export const MIN_FORM_SUBMIT_DELAY_MS = 1_500
export const MAX_FORM_TOKEN_AGE_MS = 24 * 60 * 60 * 1000
const MAX_CLOCK_SKEW_MS = 5_000
const TOKEN_PATTERN = /^v1\.(\d{10,16})\.([0-9a-f]{16})\.([A-Za-z0-9_-]{43})$/

const ephemeralFallbackSecret = randomBytes(32)

export type ContactFormTokenResult =
  | { ok: true; ageMs: number }
  | { ok: false; reason: 'missing' | 'invalid' | 'expired' | 'too_fast' }

function resolveSigningKey(env: Record<string, string | undefined> = process.env): Buffer {
  const configuredSecret = env.CONTACT_FORM_SECRET?.trim()
  if (configuredSecret && Buffer.byteLength(configuredSecret, 'utf8') >= 16) {
    return createHmac('sha256', configuredSecret).update('xyy:contact-form-token:v1').digest()
  }
  const contactToken = env.DIRECTUS_CONTACT_TOKEN?.trim()
  if (contactToken && Buffer.byteLength(contactToken, 'utf8') >= 32) {
    return createHmac('sha256', contactToken).update('xyy:contact-form-token:v1').digest()
  }
  return ephemeralFallbackSecret
}

export function createContactFormToken(
  options: { now?: number; env?: Record<string, string | undefined> } = {}
): string {
  const issuedAt = Math.trunc(options.now ?? Date.now())
  const nonce = randomBytes(8).toString('hex')
  const payload = `v1.${issuedAt}.${nonce}`
  const signature = createHmac('sha256', resolveSigningKey(options.env))
    .update(payload)
    .digest('base64url')
  return `${payload}.${signature}`
}

export function verifyContactFormToken(
  token: unknown,
  options: {
    now?: number
    env?: Record<string, string | undefined>
    minDelayMs?: number
  } = {}
): ContactFormTokenResult {
  if (typeof token !== 'string' || !token.trim()) {
    return { ok: false, reason: 'missing' }
  }
  const match = TOKEN_PATTERN.exec(token.trim())
  if (!match) {
    return { ok: false, reason: 'invalid' }
  }

  const [, issuedAtRaw, nonce, providedSignature] = match
  const payload = `v1.${issuedAtRaw}.${nonce}`
  const expectedSignature = createHmac('sha256', resolveSigningKey(options.env))
    .update(payload)
    .digest()
  const actualSignature = Buffer.from(providedSignature, 'base64url')
  if (
    actualSignature.length !== expectedSignature.length ||
    !timingSafeEqual(actualSignature, expectedSignature)
  ) {
    return { ok: false, reason: 'invalid' }
  }

  const issuedAt = Number(issuedAtRaw)
  if (!Number.isSafeInteger(issuedAt)) {
    return { ok: false, reason: 'invalid' }
  }

  const now = options.now ?? Date.now()
  const ageMs = now - issuedAt
  if (ageMs < -MAX_CLOCK_SKEW_MS) {
    return { ok: false, reason: 'invalid' }
  }
  if (ageMs > MAX_FORM_TOKEN_AGE_MS) {
    return { ok: false, reason: 'expired' }
  }
  const minDelayMs = options.minDelayMs ?? MIN_FORM_SUBMIT_DELAY_MS
  if (ageMs < minDelayMs) {
    return { ok: false, reason: 'too_fast' }
  }
  return { ok: true, ageMs }
}
