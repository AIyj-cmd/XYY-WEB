import { afterEach, describe, expect, it, vi } from 'vitest'
import { CMS_SEEDS } from '../../scripts/data/cms-seed-config.mjs'
import { ENGLISH_SERVICE_SOURCES } from '@/i18n/service-source-catalog'
import { translateReviewedService } from '@/i18n/service-sources'
import { getFaqs, getServicePageContent, __setDirectusRequesterForTests } from '@/lib/directus'
import { SERVICE_PAGE_CONFIG } from '@/data/service-pages/config'

const legacySlas = new Set([
  'xiefu-yuncang',
  'huadong-xiefu-yuncang',
  'zhibo-cangpei',
  'huanan-xiefu-yuncang',
])
const legacyStat = { stat: '18:00前', label: '截单时间', sub: '当日24:00前发出' }

function oldCmsPage(slug: string) {
  const seed = CMS_SEEDS.service_pages.find((row) => row.slug === slug)
  if (!seed) throw new Error(`missing CMS seed: ${slug}`)
  const page = { id: `baseline-${slug}`, ...structuredClone(seed) }
  page.stats = page.stats.map((stat) =>
    stat.stat === '当日推单' && stat.label === '揽收安排' ? { ...legacyStat } : stat
  )
  return page
}

function oldCmsFaqs(slug: string) {
  return CMS_SEEDS.faqs
    .filter((faq) => faq.faqPageKey === slug)
    .map((faq, index) => ({
      id: `baseline-${slug}-${index + 1}`,
      sort: faq.sort,
      question: faq.question,
      answer: faq.answer,
    }))
}

afterEach(() => {
  __setDirectusRequesterForTests(null)
  vi.unstubAllEnvs()
})

describe('old approved CMS service objects remain accepted by the current English path', () => {
  it.each([...legacySlas])('translates the independent old %s CMS object', async (slug) => {
    const page = oldCmsPage(slug)
    const faqs = oldCmsFaqs(slug)
    __setDirectusRequesterForTests(async (collection) => {
      if (collection === 'service_pages') return [page]
      if (collection === 'faqs') return faqs
      throw new Error(`unexpected collection: ${collection}`)
    })

    const {
      slug: _slug,
      variant: _variant,
      presentation: _presentation,
      faqs: fallbackFaqs,
      ...fallback
    } = SERVICE_PAGE_CONFIG[slug]
    void _slug
    void _variant
    void _presentation
    const [content, cmsFaqs] = await Promise.all([
      getServicePageContent(slug, fallback),
      getFaqs(
        slug,
        fallbackFaqs.map(({ q, a }) => ({ q, a }))
      ),
    ])
    const result = translateReviewedService(ENGLISH_SERVICE_SOURCES[slug], content, cmsFaqs)

    expect(result.content).toEqual(ENGLISH_SERVICE_SOURCES[slug].english)
    expect(result.faqs).toEqual(ENGLISH_SERVICE_SOURCES[slug].englishFaqs)
    expect(JSON.stringify(result)).not.toContain('18:00')
    expect(JSON.stringify(result)).not.toContain('当日24:00前发出')
  })
})
