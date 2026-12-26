import type { APIRoute } from 'astro'

import { checkContactRequestOrigin, detectContactProbe } from '@/lib/contact/anti-abuse'
import { validateCalculatorLead } from '@/lib/contact/calculator-lead'
import { validateCrossborderLead } from '@/lib/contact/crossborder-lead'
import { verifyContactFormToken } from '@/lib/contact/form-token'
import { contactJson, MAX_CONTACT_BODY_BYTES, readContactJson } from '@/lib/contact/http'
import {
  getContactRequesterId,
  getContactRateLimit,
  resetContactRateLimitForTests,
} from '@/lib/contact/rate-limit'
import { storeContactLead } from '@/lib/contact/storage'
import { validateContactBody } from '@/lib/contact/validation'

export { resetContactRateLimitForTests as __resetContactRateLimitForTests }

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const contentLength = Number(request.headers.get('content-length') || 0)
    if (contentLength > MAX_CONTACT_BODY_BYTES) {
      return contactJson({ error: '提交内容过大，请精简后再试', code: 'body_too_large' }, 413)
    }

    const mediaType = request.headers.get('content-type')?.split(';', 1)[0]?.trim().toLowerCase()
    if (mediaType !== 'application/json') {
      return contactJson({ error: '请求格式不正确', code: 'unsupported_content_type' }, 415)
    }

    const originCheck = checkContactRequestOrigin(request, locals)
    if (!originCheck.ok) {
      return contactJson({ error: '请通过官网页面正常提交咨询', code: 'origin_not_allowed' }, 403)
    }

    const rateLimit = getContactRateLimit(getContactRequesterId(locals?.requesterIp))
    if (rateLimit.limited) {
      return contactJson(
        {
          error: '提交过于频繁，请稍后再试',
          code: 'rate_limited',
          retryAfterSeconds: rateLimit.retryAfterSeconds,
        },
        429,
        { 'Retry-After': String(rateLimit.retryAfterSeconds) }
      )
    }

    const parsed = await readContactJson(request)
    if (parsed.error) return parsed.error

    const tokenCheck = verifyContactFormToken(parsed.body.formToken)
    if (!tokenCheck.ok) {
      if (tokenCheck.reason === 'too_fast') {
        return contactJson({ error: '提交过快，请稍候片刻再试', code: 'submitted_too_fast' }, 400)
      }
      if (tokenCheck.reason === 'expired') {
        return contactJson(
          { error: '页面已过期，请刷新页面后重新提交咨询', code: 'form_token_expired' },
          400
        )
      }
      return contactJson(
        { error: '表单校验未通过，请刷新页面后重试', code: 'form_token_invalid' },
        403
      )
    }

    const validated =
      parsed.body.leadSource === 'website_calculator'
        ? validateCalculatorLead(parsed.body)
        : parsed.body.leadSource === 'website_crossborder_en'
          ? validateCrossborderLead(parsed.body)
          : validateContactBody(parsed.body)
    if ('honeypot' in validated) return contactJson({ success: true })
    if ('error' in validated)
      return contactJson({ error: validated.error, code: 'validation_failed' }, 400)

    const probe = detectContactProbe(validated.lead, parsed.body)
    if (probe.suspected) {
      console.warn('[contact] suppressed suspected probe lead', { reason: probe.reason })
      return contactJson({ success: true })
    }

    const stored = await storeContactLead(validated.lead)
    if ('error' in stored)
      return contactJson({ error: stored.error, code: 'storage_unavailable' }, 503)
    return contactJson({ success: true })
  } catch {
    return contactJson({ error: '服务器错误，请稍后重试', code: 'internal_error' }, 500)
  }
}
