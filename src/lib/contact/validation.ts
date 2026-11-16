export interface ContactLead {
  name: string
  countryOrRegion: string
  phone: string
  company: string | null
  email: string | null
  service: string | null
  message: string
}

export const CONTACT_FIELD_MAX_LENGTHS = {
  name: 80,
  company: 120,
  service: 80,
  countryOrRegion: 80,
  phone: 40,
  email: 120,
  message: 1100,
} as const

const clean = (value: unknown, maxLength = 500) =>
  typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

const rawString = (value: unknown) => (typeof value === 'string' ? value : '')

export function isWithinContactFieldLength(value: string, maxLength: number) {
  return value.length <= maxLength
}

export function isValidCountryOrRegion(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    isWithinContactFieldLength(value, CONTACT_FIELD_MAX_LENGTHS.countryOrRegion) &&
    !/[\r\n\u2028\u2029]/u.test(value)
  )
}

export function isValidContactEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidInternationalContactPhone(phone: string) {
  const normalized = phone.replace(/[\s()-]/g, '')
  return /^\+[1-9]\d{6,14}$/.test(normalized)
}

export function isValidContactPhone(phone: string) {
  return (
    /^1[3-9]\d{9}$/.test(phone.replace(/[\s()-]/g, '')) || isValidInternationalContactPhone(phone)
  )
}

export function maskContactPhone(phone: string) {
  return phone.length > 7 ? `${phone.slice(0, 3)}****${phone.slice(-4)}` : '***'
}

export function validateContactBody(body: Record<string, unknown>) {
  if (clean(body.website, 200)) return { honeypot: true as const }

  const name = clean(body.name, 80)
  const rawCountryOrRegion = body.countryOrRegion
  const rawPhone = rawString(body.phone)
  const rawEmail = rawString(body.email)
  const phone = clean(rawPhone, CONTACT_FIELD_MAX_LENGTHS.phone)
  const company = clean(body.company, 120)
  const email = clean(rawEmail, CONTACT_FIELD_MAX_LENGTHS.email)
  const service = clean(body.service, 80)
  const message = clean(body.message, CONTACT_FIELD_MAX_LENGTHS.message)
  const privacyConsent = clean(body.privacyConsent, 10)
  const isEnglish = clean(body.locale, 10) === 'en'

  if (!isWithinContactFieldLength(rawString(body.message), CONTACT_FIELD_MAX_LENGTHS.message)) {
    return { error: '需求描述不能超过1100个字符' }
  }
  if (!isWithinContactFieldLength(rawPhone, CONTACT_FIELD_MAX_LENGTHS.phone)) {
    return { error: '国际电话号码长度不能超过40个字符' }
  }
  for (const [field, max] of [
    ['name', 80],
    ['company', 120],
    ['service', 80],
  ] as const) {
    if (!isWithinContactFieldLength(rawString(body[field]), max))
      return { error: '字段长度超出限制' }
  }
  if (!isWithinContactFieldLength(rawEmail, CONTACT_FIELD_MAX_LENGTHS.email)) {
    return { error: '邮箱长度不能超过120个字符' }
  }
  if (
    typeof rawCountryOrRegion === 'string' &&
    rawCountryOrRegion &&
    !isValidCountryOrRegion(rawCountryOrRegion)
  ) {
    return { error: '国家或地区应为不超过80个字符的单行文字' }
  }
  if (rawCountryOrRegion != null && typeof rawCountryOrRegion !== 'string') {
    return { error: '国家或地区应为不超过80个字符的单行文字' }
  }
  if (privacyConsent !== 'on' && privacyConsent !== 'true') {
    return { error: '请先同意个人信息使用说明' }
  }

  if (isEnglish) {
    if (!email || !isValidContactEmail(email)) return { error: '请输入有效的邮箱地址' }
    if (phone && !isValidContactPhone(phone)) {
      return { error: '请填写有效的中国大陆手机号或含 + 和区号的国际电话号码' }
    }
  } else {
    if (!isValidContactPhone(phone)) {
      return { error: '请填写有效的中国大陆手机号或含 + 和区号的国际电话号码' }
    }
    if (email && !isValidContactEmail(email)) return { error: '请输入有效的邮箱地址' }
  }

  const lead: ContactLead = {
    name,
    countryOrRegion: typeof rawCountryOrRegion === 'string' ? rawCountryOrRegion.trim() : '',
    phone,
    company: company || null,
    email: email || null,
    service: service || null,
    message,
  }
  return { lead }
}
