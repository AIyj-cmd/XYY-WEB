import type { FaqItem, FeatureItem, StatItem } from '@/data/service'
import type { ServicePageContent } from '@/lib/directus-content-queries'
import { CLAIM_TEXT } from '@/lib/claims'
import { LEGACY_SHIPPING_SLA_SOURCE } from '@/lib/claims/fulfillment-performance'

export interface EnglishServiceSource {
  source: ServicePageContent
  legacySources?: ServicePageContent[]
  english: ServicePageContent
  sourceFaqs: FaqItem[]
  legacySourceFaqs?: FaqItem[]
  englishFaqs: FaqItem[]
}

const blankContent = (): ServicePageContent => ({
  title: '',
  description: '',
  breadcrumbLabel: '',
  eyebrow: '',
  h1: '',
  h1sub: '',
  heroDesc: '',
  imgSrc: '',
  imgAlt: '',
  contentDesc: '',
  featuresLabel: '',
  stats: [],
  features: [],
})

const same = (left: unknown, right: unknown): boolean => {
  if (Object.is(left, right)) return true
  if (Array.isArray(left) || Array.isArray(right)) {
    return (
      Array.isArray(left) &&
      Array.isArray(right) &&
      left.length === right.length &&
      left.every((value, index) => same(value, right[index]))
    )
  }
  if (left && right && typeof left === 'object' && typeof right === 'object') {
    const leftRecord = left as Record<string, unknown>
    const rightRecord = right as Record<string, unknown>
    const keys = Object.keys(leftRecord)
    return (
      keys.length === Object.keys(rightRecord).length &&
      keys.every(
        (key) => Object.hasOwn(rightRecord, key) && same(leftRecord[key], rightRecord[key])
      )
    )
  }
  return false
}

export function translateReviewedService(
  catalog: EnglishServiceSource,
  content: ServicePageContent,
  faqs: FaqItem[]
) {
  const contentMatches =
    same(content, catalog.source) || catalog.legacySources?.some((source) => same(content, source))
  if (
    !contentMatches &&
    Object.values(content).some((value) => (Array.isArray(value) ? value.length : value))
  ) {
    console.warn('[english-service] omitted unreviewed service content')
  }
  const sourceFaqIndex = (faq: FaqItem) =>
    catalog.sourceFaqs.findIndex(
      (source, index) =>
        same(source, faq) ||
        Boolean(catalog.legacySourceFaqs?.[index] && same(catalog.legacySourceFaqs[index], faq))
    )
  const translatedFaqs = faqs.map(sourceFaqIndex).filter((index) => index !== -1)
  if (translatedFaqs.length !== faqs.length)
    console.warn('[english-service] omitted unreviewed FAQ content')
  return {
    content: contentMatches ? catalog.english : blankContent(),
    faqs: translatedFaqs.map((index) => catalog.englishFaqs[index]),
  }
}

export const sourceContent = (
  fields: Omit<ServicePageContent, 'stats' | 'features'>,
  stats: readonly StatItem[],
  features: FeatureItem[]
): ServicePageContent => ({ ...fields, stats, features })

const legacyShippingSla = LEGACY_SHIPPING_SLA_SOURCE
const legacyShippingStat: StatItem = {
  stat: '18:00前',
  label: '截单时间',
  sub: '当日24:00前发出',
}

export function withLegacyShippingSlaStats(source: ServicePageContent): ServicePageContent {
  return {
    ...source,
    stats: source.stats.map((stat) =>
      stat.stat === '当日推单' && stat.label === '揽收安排' ? legacyShippingStat : stat
    ),
  }
}

/** Exact pre-2026-10-30 CMS SLA source, retained only for reviewed service snapshots. */
export function withLegacyShippingSlaSource(source: ServicePageContent): ServicePageContent {
  const current = CLAIM_TEXT.shippingSla
  const replace = (value: string) => value.replaceAll(current, legacyShippingSla)
  return {
    ...source,
    title: replace(source.title),
    description: replace(source.description),
    breadcrumbLabel: replace(source.breadcrumbLabel),
    eyebrow: replace(source.eyebrow),
    h1: replace(source.h1),
    h1sub: replace(source.h1sub),
    heroDesc: replace(source.heroDesc),
    imgSrc: replace(source.imgSrc),
    imgAlt: replace(source.imgAlt),
    contentDesc: replace(source.contentDesc),
    featuresLabel: replace(source.featuresLabel),
    stats: source.stats.map((stat) =>
      stat.stat === '当日推单' && stat.label === '揽收安排'
        ? legacyShippingStat
        : { ...stat, stat: replace(stat.stat), label: replace(stat.label), sub: replace(stat.sub) }
    ),
    features: source.features.map((feature) => ({
      title: replace(feature.title),
      desc: replace(feature.desc),
    })),
  }
}

export function withLegacyShippingSlaFaqs(sourceFaqs: FaqItem[]): FaqItem[] {
  const current = CLAIM_TEXT.shippingSla
  return sourceFaqs.map(({ q, a }) => ({
    q,
    a: a.replaceAll(current, legacyShippingSla).replaceAll('揽收节点', '截单节点'),
  }))
}
