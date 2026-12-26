import { isValidContactEmail, isValidContactPhone, type ContactLead } from './validation'

const ALLOWED_KEYS = new Set([
  'leadSource',
  'website',
  'formToken',
  'privacyConsent',
  'name',
  'contact',
  'platform',
  'category',
  'monthlyOrders',
  'destination',
  'notes',
])

const singleLine = (value: unknown, max: number) => {
  if (value === undefined || value === null || value === '') return ''
  if (typeof value !== 'string' || value.length > max || /[\r\n\u2028\u2029]/u.test(value)) {
    return null
  }
  return value.trim()
}

export function isValidCrossborderContact(value: string) {
  return isValidContactEmail(value) || isValidContactPhone(value)
}

export function validateCrossborderLead(body: Record<string, unknown>) {
  if (typeof body.website === 'string' && body.website.trim()) return { honeypot: true as const }
  if (Object.keys(body).some((key) => !ALLOWED_KEYS.has(key))) {
    return { error: 'Invalid inquiry fields' }
  }
  if (body.privacyConsent !== 'on' && body.privacyConsent !== 'true') {
    return { error: 'Please accept the privacy notice before submitting' }
  }

  const name = singleLine(body.name, 80)
  const contact = singleLine(body.contact, 120)
  const platform = singleLine(body.platform, 60)
  const category = singleLine(body.category, 60)
  const monthlyOrders = singleLine(body.monthlyOrders, 40)
  const destination = singleLine(body.destination, 80)
  const rawNotes = body.notes === undefined || body.notes === null ? '' : body.notes

  if (!name) return { error: 'Please enter your name' }
  if (!contact || !isValidCrossborderContact(contact)) {
    return { error: 'Please enter a valid email address or international WhatsApp number' }
  }
  if (platform === null || category === null || monthlyOrders === null || destination === null) {
    return { error: 'Inquiry field format or length is invalid' }
  }
  if (typeof rawNotes !== 'string' || rawNotes.length > 600) {
    return { error: 'Notes must be 600 characters or fewer' }
  }
  const notes = rawNotes.trim()

  const isEmail = isValidContactEmail(contact)
  const lines = [
    'Source: website_crossborder_en',
    `Contact: ${contact}`,
    platform ? `Target Platform: ${platform}` : null,
    category ? `Category: ${category}` : null,
    monthlyOrders ? `Est. Monthly Orders: ${monthlyOrders}` : null,
    destination ? `Destination Market: ${destination}` : null,
    notes ? `Notes: ${notes}` : null,
  ].filter(Boolean)

  const message = lines.join('\n')
  if (message.length > 1100) return { error: 'Inquiry details exceed the maximum length' }

  const lead: ContactLead = {
    name,
    countryOrRegion: destination,
    phone: isEmail ? '' : contact,
    company: null,
    email: isEmail ? contact : null,
    service: '跨境云仓',
    message,
  }
  return { lead }
}
