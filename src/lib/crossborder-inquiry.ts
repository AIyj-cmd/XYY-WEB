export const CROSSBORDER_PLATFORMS = [
  'Shopify',
  'TikTok Shop',
  'Amazon FBA',
  'WooCommerce',
  'Multi-platform / Other',
] as const

export const CROSSBORDER_CATEGORIES = [
  'Apparel',
  'Footwear',
  'Activewear / Streetwear',
  'Intimates & Kidswear',
  'Accessories / Other',
] as const

export const CROSSBORDER_DESTINATIONS = [
  'United States (US)',
  'United Kingdom (UK)',
  'European Union (EU)',
  'Canada',
  'Australia',
  'Multi-region / Global',
] as const

const PLATFORM_ALIASES: Record<string, (typeof CROSSBORDER_PLATFORMS)[number]> = {
  shopify: 'Shopify',
  tiktok: 'TikTok Shop',
  'tiktok-shop': 'TikTok Shop',
  tiktok_shop: 'TikTok Shop',
  tiktokshop: 'TikTok Shop',
  'tiktok shop': 'TikTok Shop',
  amazon: 'Amazon FBA',
  fba: 'Amazon FBA',
  'amazon-fba': 'Amazon FBA',
  amazon_fba: 'Amazon FBA',
  'amazon fba': 'Amazon FBA',
  woocommerce: 'WooCommerce',
  woo: 'WooCommerce',
  other: 'Multi-platform / Other',
  multi: 'Multi-platform / Other',
  'multi-platform': 'Multi-platform / Other',
}

const CATEGORY_ALIASES: Record<string, (typeof CROSSBORDER_CATEGORIES)[number]> = {
  apparel: 'Apparel',
  clothing: 'Apparel',
  fashion: 'Apparel',
  garments: 'Apparel',
  womenswear: 'Apparel',
  menswear: 'Apparel',
  footwear: 'Footwear',
  shoes: 'Footwear',
  streetwear: 'Activewear / Streetwear',
  activewear: 'Activewear / Streetwear',
  sportswear: 'Activewear / Streetwear',
  underwear: 'Intimates & Kidswear',
  intimates: 'Intimates & Kidswear',
  lingerie: 'Intimates & Kidswear',
  children: 'Intimates & Kidswear',
  kidswear: 'Intimates & Kidswear',
  kids: 'Intimates & Kidswear',
  accessories: 'Accessories / Other',
  other: 'Accessories / Other',
}

const DESTINATION_ALIASES: Record<string, string> = {
  us: 'United States (US)',
  usa: 'United States (US)',
  'united states': 'United States (US)',
  'united-states': 'United States (US)',
  uk: 'United Kingdom (UK)',
  gb: 'United Kingdom (UK)',
  'united kingdom': 'United Kingdom (UK)',
  'united-kingdom': 'United Kingdom (UK)',
  eu: 'European Union (EU)',
  europe: 'European Union (EU)',
  ca: 'Canada',
  canada: 'Canada',
  au: 'Australia',
  australia: 'Australia',
  global: 'Multi-region / Global',
  worldwide: 'Multi-region / Global',
  multi: 'Multi-region / Global',
}

export interface CrossborderPrefill {
  platform?: string
  category?: string
  monthlyOrders?: string
  destination?: string
  notes?: string
  summaryItems: string[]
  hasPrefill: boolean
}

const cleanSingle = (value: string | null, max: number) => {
  if (!value) return ''
  return value
    .replace(/[\r\n\u2028\u2029]+/gu, ' ')
    .trim()
    .slice(0, max)
}

const firstParam = (params: URLSearchParams, keys: readonly string[]) => {
  for (const key of keys) {
    const value = params.get(key)
    if (value && value.trim()) return value
  }
  return null
}

export function isValidEmailOrWhatsApp(value: string) {
  const trimmed = value.trim()
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return true
  const compact = trimmed.replace(/[\s()-]/g, '')
  return /^\+[1-9]\d{6,14}$/.test(compact) || /^1[3-9]\d{9}$/.test(compact)
}

export function parseCrossborderQuery(input: string | URLSearchParams): CrossborderPrefill {
  const params = typeof input === 'string' ? new URLSearchParams(input) : input
  const summaryItems: string[] = []
  const result: CrossborderPrefill = { summaryItems, hasPrefill: false }

  const rawPlatform = cleanSingle(firstParam(params, ['platform', 'channel', 'store']), 60)
  if (rawPlatform) {
    const mapped = PLATFORM_ALIASES[rawPlatform.toLowerCase()]
    result.platform = mapped ?? 'Multi-platform / Other'
    summaryItems.push(mapped ?? rawPlatform)
  }

  const rawCategory = cleanSingle(firstParam(params, ['category', 'cat', 'product']), 60)
  if (rawCategory) {
    const mapped = CATEGORY_ALIASES[rawCategory.toLowerCase()]
    result.category = mapped ?? 'Accessories / Other'
    summaryItems.push(mapped ?? rawCategory)
  }

  const rawOrders = cleanSingle(
    firstParam(params, ['orders', 'monthlyOrders', 'monthly_orders', 'volume']),
    40
  )
  if (rawOrders) {
    result.monthlyOrders = rawOrders
    summaryItems.push(`${rawOrders} orders/mo`)
  }

  const rawDest = cleanSingle(
    firstParam(params, ['dest', 'destination', 'market', 'country', 'region']),
    80
  )
  if (rawDest) {
    const mapped = DESTINATION_ALIASES[rawDest.toLowerCase()]
    result.destination = mapped ?? rawDest
    summaryItems.push(result.destination)
  }

  const rawNotes = firstParam(params, ['notes', 'note', 'message'])
  if (rawNotes) {
    const cleanedNotes = rawNotes.trim().slice(0, 600)
    if (cleanedNotes) {
      result.notes = cleanedNotes
      if (!summaryItems.length) summaryItems.push('Project notes')
    }
  }

  result.hasPrefill = Boolean(
    result.platform || result.category || result.monthlyOrders || result.destination || result.notes
  )
  return result
}
