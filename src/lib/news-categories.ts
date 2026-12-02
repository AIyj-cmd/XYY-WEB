export type NewsCategoryLocale = 'zh-CN' | 'en'

export type NewsCategoryPage = {
  locale: NewsCategoryLocale
  category: string
  slug: string
  path: string
  title: string
  description: string
  heroTitle: readonly [string, string]
  intro: string
  counterpartPath?: string
  counterpartCategory?: string
}

export const NEWS_CATEGORY_PAGES: readonly NewsCategoryPage[] = [
  {
    locale: 'zh-CN',
    category: '新亦源动态',
    slug: 'xinyiyuan-news',
    path: '/news/category/xinyiyuan-news',
    title: '新亦源动态｜鞋服仓配服务与品牌资讯｜新亦源',
    description:
      '关注广州新亦源鞋服云仓仓网拓展、行业展会论坛、团队培训与品牌客户合作动态，及时了解鞋服供应链与数智仓配实践进展。',
    heroTitle: ['新亦源动态', '鞋服供应链实践'],
    intro: '记录新亦源在鞋服仓配、退货质检与供应链协同中的服务实践和品牌动态。',
    counterpartPath: '/en/news/category/xinyiyuan-news',
    counterpartCategory: 'xinyiyuan-news',
  },
  {
    locale: 'zh-CN',
    category: '卖家指南',
    slug: 'seller-guides',
    path: '/news/category/seller-guides',
    title: '卖家指南｜鞋服仓配百科｜新亦源',
    description:
      '面向鞋服品牌与电商团队的实务指南，涵盖云仓选型验收、退货质检分级、大促弹性履约、多仓协同与 ERP 系统对接经验。',
    heroTitle: ['卖家指南', '读懂鞋服仓配'],
    intro: '围绕鞋服仓配、退货质检和物流协同，分享行业观察与运营实践。',
  },
  {
    locale: 'en',
    category: 'xinyiyuan-news',
    slug: 'xinyiyuan-news',
    path: '/en/news/category/xinyiyuan-news',
    title: 'XINYIYUAN news',
    description:
      'Follow XINYIYUAN updates, apparel fulfilment practice and supply-chain developments for brand teams.',
    heroTitle: ['XINYIYUAN news.', 'Apparel fulfilment practice.'],
    intro:
      'Updates from XINYIYUAN on apparel fulfilment practice, quality operations and supply-chain collaboration.',
    counterpartPath: '/news/category/xinyiyuan-news',
    counterpartCategory: '新亦源动态',
  },
  {
    locale: 'en',
    category: 'industry-news',
    slug: 'industry-news',
    path: '/en/news/category/industry-news',
    title: 'Apparel supply-chain industry news',
    description:
      'Read apparel supply-chain industry news, fulfilment operations insights and practical logistics perspectives.',
    heroTitle: ['Industry news.', 'Apparel operations.'],
    intro:
      'Industry observations on apparel fulfilment, returns operations and supply-chain coordination.',
  },
]

export function getNewsCategoryPage(locale: NewsCategoryLocale, slug: string) {
  return NEWS_CATEGORY_PAGES.find((page) => page.locale === locale && page.slug === slug)
}

export const SELLER_GUIDE_CATEGORIES = ['卖家指南', '行业资讯', '物流干货', '政策解读'] as const
export const LEGACY_SELLER_GUIDE_SLUGS = ['industry-news', 'logistics-guides', 'policy-updates']

export function chineseNewsCategoryFilter(category?: string) {
  if (!category) return {}
  return {
    category: category === '卖家指南' ? { _in: [...SELLER_GUIDE_CATEGORIES] } : { _eq: category },
  }
}

export function normalizeChineseNewsCategory(category: string) {
  return (SELLER_GUIDE_CATEGORIES as readonly string[]).includes(category) ? '卖家指南' : category
}

export function getNewsCategoryPageForCategory(locale: NewsCategoryLocale, category: string) {
  const normalized = locale === 'zh-CN' ? normalizeChineseNewsCategory(category) : category
  return NEWS_CATEGORY_PAGES.find((page) => page.locale === locale && page.category === normalized)
}

export function newsCategoryHref(locale: NewsCategoryLocale, category: string) {
  const page = getNewsCategoryPageForCategory(locale, category)
  if (page) return page.path
  const params = new URLSearchParams(locale === 'en' ? { category } : { cat: category })
  return `${locale === 'en' ? '/en/news' : '/news'}?${params}`
}

export function visibleEnglishCategoryKeys(keys: readonly string[], active?: string) {
  return keys.filter((key) => Boolean(getNewsCategoryPageForCategory('en', key)) || active === key)
}
