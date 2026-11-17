import type { FaqItem } from './directus-types'

export function normalizeNewsFaqs(faqs: FaqItem[]): FaqItem[] {
  return faqs.map((item) => ({
    ...item,
    q: item.q.replaceAll('行业动态', '鞋服仓配百科'),
    a: item.a.replaceAll('行业动态', '鞋服仓配百科'),
  }))
}
