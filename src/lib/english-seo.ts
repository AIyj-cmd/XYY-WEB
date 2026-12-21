const BRAND_SUFFIX = ' | XINYIYUAN Supply Chain'
const MAX_FULL_TITLE_LENGTH = 60
const MAX_DESCRIPTION_LENGTH = 160
const MIN_DESCRIPTION_LENGTH = 70

type EnglishSeoInput = {
  slug?: string
  title: string
  summary?: string
  description?: string
}

type EnglishSeoMetadata = {
  title: string
  description: string
}

const reviewedNewsMetadata: Record<string, EnglishSeoMetadata> = {
  'logistics-tracking-visualization': {
    title: 'Logistics Tracking and Delivery',
    description:
      'How XINYIYUAN uses order milestones, timeliness alerts and exception handling to make apparel logistics tracking clearer for merchants.',
  },
  'xinyiyuan-15-years-growth': {
    title: 'XINYIYUAN’s Fifteen-Year Growth',
    description:
      'Key milestones in XINYIYUAN’s growth from an apparel logistics team to a warehouse-network and supply-chain services provider.',
  },
  'cloud-warehouse-20q': {
    title: '20 Cloud Warehouse Questions',
    description:
      'A decision checklist for apparel and footwear brands assessing warehouse networks, inspection, systems, fulfilment and contract terms.',
  },
  'xyy-2027-strategy': {
    title: '2027 Strategic Planning Meeting',
    description:
      'XINYIYUAN reviewed 2026 operations and set priorities for organisational capability, cross-team collaboration and long-term development.',
  },
  'xinyiyuan-2026-qimingxing-graduation': {
    title: 'Morning Star Cohort Two Graduates',
    description:
      'A look at the 2026 Morning Star programme’s graduation ceremony, learning outcomes and management-trainee development across three locations.',
  },
  'xinyiyuan-dongguan-yungu-mid-autumn': {
    title: 'Yungu Mid-Autumn Gathering',
    description:
      'XINYIYUAN’s Dongguan Yungu warehouse marked Mid-Autumn with employee exchanges, care activities and team-building moments.',
  },
  'xinyiyuan-2026-guangdong-fashion-week': {
    title: 'Guangdong Fashion Week 2026',
    description:
      'At Guangdong Fashion Week 2026, XINYIYUAN shared how apparel warehousing, inspection and fulfilment support fashion-industry operations.',
  },
  'xinyiyuan-2026-chwe-shenzhen-expo': {
    title: 'CHWE Shenzhen 2026',
    description:
      'XINYIYUAN joined CHWE Shenzhen to discuss cross-border apparel warehousing, inspection, returns preparation and fulfilment services.',
  },
  'xinyiyuan-zhaoqing-team-building-2026': {
    title: 'Zhaoqing Warehouse Team Awards',
    description:
      'XINYIYUAN’s Zhaoqing warehouse recognised skill-competition role models through a team-building trip and competition awards event.',
  },
  'xinyiyuan-2026-cadre-training': {
    title: '2026 Frontline Management Training',
    description:
      'XINYIYUAN’s Morning Star training developed communication, team leadership and execution skills for frontline management teams.',
  },
  'xinyiyuan-2026-logistics-forum': {
    title: 'Guangzhou Logistics Forum 2026',
    description:
      'At the 2026 Guangzhou Logistics and Supply Chain Forum, XINYIYUAN discussed value creation in apparel supply-chain operations.',
  },
  '2026-rising-stars-launch': {
    title: '2026 Morning Star Programme Launch',
    description:
      'The 2026 Morning Star Management Trainee Programme launched across Guangzhou, Shanghai and Hefei with its first training course.',
  },
  'xingtai-warehouse-opening': {
    title: 'Xingtai Warehouse Opening',
    description:
      'XINYIYUAN’s Xingtai warehouse opening combined a Dragon Boat Festival care event with employee exchanges and team activities.',
  },
  'school-and-enterprise': {
    title: 'School–Enterprise Collaboration',
    description:
      'XINYIYUAN and Guangzhou South China Business Trade College are developing logistics talent through courses, training bases and employer-linked classes.',
  },
  'morning-star-phase-2': {
    title: 'Morning Star Phase II Selection',
    description:
      'Twenty-two management trainees were selected for Morning Star Phase II after applications, assessments and interviews across warehouse roles.',
  },
}

const reviewedServiceMetadata: Record<string, EnglishSeoMetadata> = {
  'xiefu-yuncang': {
    title: 'Omnichannel Apparel Fulfillment',
    description:
      'Omnichannel apparel warehousing and B2C, B2B and O2O order fulfillment in China, with style-color-size control and contract-confirmed timelines.',
  },
  'kuajing-yuncang': {
    title: 'China-Based Apparel Fulfillment',
    description:
      'China-based apparel warehousing, export prep, QC inspection, relabeling, repacking and returns handling for DTC and marketplace brands.',
  },
  'huanan-xiefu-yuncang': {
    title: 'South China Apparel Fulfilment',
    description:
      'Apparel warehousing across Guangzhou, Dongguan, Foshan and Zhaoqing for e-commerce dispatch, replenishment, returns and inspection.',
  },
  'huadong-xiefu-yuncang': {
    title: 'East China Warehouse & Fulfillment',
    description:
      'East China warehouse network across Shanghai Qingpu, Kunshan and Hefei for apparel e-commerce dispatch, store replenishment and returns inspection.',
  },
  'zhibo-cangpei': {
    title: 'Livestream Apparel Fulfilment',
    description:
      'Coordinate multi-platform livestream orders with flexible capacity, returns inspection and re-listing; fulfilment timing follows the agreed contract.',
  },
  'tuihuo-zhijian': {
    title: 'Apparel Returns Inspection in China',
    description:
      'Brand-approved A, B+, B- and C routing for apparel returns, with inspection and re-listing handled within the project workflow.',
  },
  'houzheng-xiufu': {
    title: 'Garment Care & Defect Repair',
    description:
      'Garment care, finishing, and defect repair covering stain removal, stitching, trims, pressing, footwear repair, and label replacement before re-inspection.',
  },
  'b2b-mendian-cangpei': {
    title: 'Apparel Retail Distribution',
    description:
      'Store replenishment, style-colour-size allocation, labels, allocation lists and ERP coordination for apparel retail distribution.',
  },
  'yundao-zhineng-jijian': {
    title: 'Smart Shipping for Retail Stores',
    description:
      'Coordinate store shipping, transfers, return-to-warehouse requests, tracking and exception follow-up with route-specific carrier plans.',
  },
  'digital-operations': {
    title: 'Logistics Digital Operations',
    description:
      'Connect orders, inventory, warehouse execution, tracking and delivery status for coordinated apparel fulfilment operations.',
  },
}

const compactWhitespace = (value: string) => value.replace(/\s+/g, ' ').trim()

function shortenAtWordBoundary(value: string, maximum: number) {
  const normalized = compactWhitespace(value)
  if (normalized.length <= maximum) return normalized
  const boundary = normalized.lastIndexOf(' ', maximum - 1)
  return `${normalized.slice(0, boundary > 12 ? boundary : maximum - 1).trimEnd()}…`
}

function fallbackDescription(input: EnglishSeoInput) {
  const summary = compactWhitespace(input.summary ?? input.description ?? '')
  const sentence = summary.match(/^(.{1,160}?[.!?])(?:\s|$)/)?.[1]
  if (sentence && sentence.length >= MIN_DESCRIPTION_LENGTH) return sentence
  if (summary.length >= MIN_DESCRIPTION_LENGTH)
    return shortenAtWordBoundary(summary, MAX_DESCRIPTION_LENGTH)
  return `Read this published XINYIYUAN insight on apparel fulfilment and supply-chain operations: ${shortenAtWordBoundary(input.title, 55)}`
}

function fallbackTitle(title: string) {
  return shortenAtWordBoundary(
    title.replace(BRAND_SUFFIX, ''),
    MAX_FULL_TITLE_LENGTH - BRAND_SUFFIX.length
  )
}

export function englishNewsSeoMetadata(input: EnglishSeoInput): EnglishSeoMetadata {
  return (
    reviewedNewsMetadata[input.slug ?? ''] ?? {
      title: fallbackTitle(input.title),
      description: fallbackDescription(input),
    }
  )
}

export function englishServiceSeoMetadata(
  slug: string,
  input: EnglishSeoInput
): EnglishSeoMetadata {
  return (
    reviewedServiceMetadata[slug] ?? {
      title: fallbackTitle(input.title),
      description: fallbackDescription(input),
    }
  )
}

export function serviceSeoMetadata(locale: string, slug: string, input: EnglishSeoInput) {
  return locale === 'en'
    ? englishServiceSeoMetadata(slug, input)
    : { title: input.title, description: input.description ?? '' }
}

export const ENGLISH_SEO_LIMITS = {
  maxFullTitle: MAX_FULL_TITLE_LENGTH,
  maxDescription: MAX_DESCRIPTION_LENGTH,
  minDescription: MIN_DESCRIPTION_LENGTH,
} as const
