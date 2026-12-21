type InquiryChoice = readonly [label: string, ...aliases: string[]]

function inquiryChoices<const T extends readonly InquiryChoice[]>(...choices: T) {
  const options = choices.map(([label]) => label) as { readonly [I in keyof T]: T[I][0] }
  const aliases: Record<string, string | undefined> = Object.fromEntries(
    choices.flatMap(([label, ...keys]) => keys.map((key) => [key, label]))
  )
  return { options, aliases }
}

const { options: CROSSBORDER_PLATFORMS, aliases: PLATFORM_ALIASES } = inquiryChoices(
  ['Shopify', 'shopify'],
  ['TikTok Shop', 'tiktok', 'tiktok-shop', 'tiktok_shop', 'tiktokshop', 'tiktok shop'],
  ['Amazon FBA', 'amazon', 'fba', 'amazon-fba', 'amazon_fba', 'amazon fba'],
  ['WooCommerce', 'woocommerce', 'woo'],
  ['Multi-platform / Other', 'other', 'multi', 'multi-platform']
)

const { options: CROSSBORDER_CATEGORIES, aliases: CATEGORY_ALIASES } = inquiryChoices(
  ['Apparel', 'apparel', 'clothing', 'fashion', 'garments', 'womenswear', 'menswear'],
  ['Footwear', 'footwear', 'shoes'],
  ['Activewear / Streetwear', 'streetwear', 'activewear', 'sportswear'],
  ['Intimates & Kidswear', 'underwear', 'intimates', 'lingerie', 'children', 'kidswear', 'kids'],
  ['Accessories / Other', 'accessories', 'other']
)

const { options: CROSSBORDER_DESTINATIONS, aliases: DESTINATION_ALIASES } = inquiryChoices(
  ['United States (US)', 'us', 'usa', 'united states', 'united-states'],
  ['United Kingdom (UK)', 'uk', 'gb', 'united kingdom', 'united-kingdom'],
  ['European Union (EU)', 'eu', 'europe'],
  ['Canada', 'ca', 'canada'],
  ['Australia', 'au', 'australia'],
  ['Multi-region / Global', 'global', 'worldwide', 'multi']
)

export { CROSSBORDER_PLATFORMS, CROSSBORDER_CATEGORIES, CROSSBORDER_DESTINATIONS }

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
