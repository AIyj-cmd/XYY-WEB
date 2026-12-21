import { CASE_FALLBACKS } from '@/data/cases'
import type { CaseDetail } from '@/data/brand/case-details'
import { CASE_FAQS } from '@/data/cases/faqs'
import type { Case, FaqItem } from '@/lib/directus'

import type { CaseClaimPageScope } from '@/lib/claims/cases'
import {
  CASE_DESCRIPTION_CANDIDATE_SOURCE_DIGESTS,
  INITIAL_CASE_SOURCE_DIGESTS,
  PUBLISHED_CASE_SOURCE_DIGESTS,
  reviewedCaseSourceDigest,
} from './case-sources'
import { ENGLISH_CASE_COPY, ENGLISH_CASE_FAQS, resolveEnglishCaseStats } from './cases-copy'
import { CANDIDATE_ENGLISH_CASE_DESCRIPTIONS } from './case-description-candidates'

export type EnglishCaseDiagnostic = {
  readonly slug: string | undefined
  readonly reason: 'unknown-source' | 'stale-source'
}

export type EnglishCaseFaq = (typeof ENGLISH_CASE_FAQS)[number]

const fallbackSourceDigests = new Map(
  CASE_FALLBACKS.filter((item): item is Case & { slug: string } => Boolean(item.slug)).map(
    (item) => [item.slug, reviewedCaseSourceDigest(item)]
  )
)

type DigestsBySlug = Readonly<Partial<Record<string, string>>>
const approvedEditions: readonly DigestsBySlug[] = [
  PUBLISHED_CASE_SOURCE_DIGESTS,
  INITIAL_CASE_SOURCE_DIGESTS,
]
const candidateDigests: DigestsBySlug = CASE_DESCRIPTION_CANDIDATE_SOURCE_DIGESTS

function reportCaseOmission({ slug, reason }: EnglishCaseDiagnostic) {
  console.warn(`[i18n:cases] omitted ${slug || 'unidentified'} case: ${reason}`)
}

/** Returns only records whose reviewed Chinese source snapshot still matches the CMS value. */
export function translateCases(items: Case[], pageScope: CaseClaimPageScope = 'cases'): Case[] {
  return items.flatMap((item) => {
    const slug = item.slug
    if (!slug || !ENGLISH_CASE_COPY[slug]) {
      reportCaseOmission({ slug, reason: 'unknown-source' })
      return []
    }
    const digest = reviewedCaseSourceDigest(item)
    const candidate = digest === candidateDigests[slug]
    if (
      !candidate &&
      digest !== fallbackSourceDigests.get(slug) &&
      !approvedEditions.some((edition) => edition[slug] === digest)
    ) {
      reportCaseOmission({ slug, reason: 'stale-source' })
      return []
    }
    const copy = ENGLISH_CASE_COPY[slug]
    const description =
      candidate && Object.hasOwn(CANDIDATE_ENGLISH_CASE_DESCRIPTIONS, slug)
        ? CANDIDATE_ENGLISH_CASE_DESCRIPTIONS[
            slug as keyof typeof CANDIDATE_ENGLISH_CASE_DESCRIPTIONS
          ]
        : copy.description(pageScope)
    return [
      {
        ...item,
        label: copy.label,
        name: copy.name,
        full_name: copy.fullName,
        category: copy.category,
        case_description: description,
        stats: resolveEnglishCaseStats(copy.stats, pageScope),
        metrics: copy.metrics(pageScope),
        details: description,
        tags: [...copy.tags(pageScope)],
      },
    ]
  })
}

/** Builds homepage modal details solely from English case records, indexed by stable slug. */
export function createEnglishHomeCaseDetails(cases: Case[]): Record<string, CaseDetail> {
  return Object.fromEntries(
    cases.flatMap((item) => {
      if (!item.slug) return []
      return [
        [
          item.slug,
          {
            slug: item.slug,
            name: item.name || item.label,
            fullName: item.full_name || item.label,
            category: item.category,
            image: item.img,
            accent: item.accent || '#2563EB',
            description: item.case_description || item.details,
            stats: item.stats?.map((stat) => ({ ...stat })) || [],
          },
        ],
      ]
    })
  )
}

function sourceFaqIndex(q: string, a: string) {
  return CASE_FAQS.findIndex((source) => source.q === q && source.a === a)
}

/** Leaves changed CMS FAQ entries out until their Chinese source and reviewed English copy are paired. */
export function translateCaseFaqs(
  items: ReadonlyArray<Pick<FaqItem, 'q' | 'a'>> = CASE_FAQS
): EnglishCaseFaq[] {
  return items.flatMap((item, index) => {
    const sourceIndex = sourceFaqIndex(item.q, item.a)
    if (sourceIndex < 0) {
      console.warn(`[i18n:cases] omitted case FAQ ${index + 1}: stale-source`)
      return []
    }
    const translation = ENGLISH_CASE_FAQS[sourceIndex]
    return translation ? [translation] : []
  })
}
