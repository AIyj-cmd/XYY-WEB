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
    description: '关注新亦源鞋服仓配服务、团队实践与品牌动态，了解供应链运营的最新进展。',
    heroTitle: ['新亦源动态', '鞋服供应链实践'],
    intro: '记录新亦源在鞋服仓配、退货质检与供应链协同中的服务实践和品牌动态。',
    counterpartPath: '/en/news/category/xinyiyuan-news',
    counterpartCategory: 'xinyiyuan-news',
  },
  {
    locale: 'zh-CN',
    category: '行业资讯',
    slug: 'industry-news',
    path: '/news/category/industry-news',
    title: '鞋服供应链行业资讯｜仓配与物流运营洞察｜新亦源',
    description: '聚焦鞋服供应链行业资讯、仓配运营变化与物流协同实践，帮助品牌理解履约现场。',
    heroTitle: ['行业资讯', '读懂鞋服仓配变化'],
    intro: '聚焦鞋服仓配、退货质检和物流协同的行业变化，分享可落地的运营观察。',
    counterpartPath: '/en/news/category/industry-news',
    counterpartCategory: 'industry-news',
  },
  {
    locale: 'zh-CN',
    category: '物流干货',
    slug: 'logistics-guides',
    path: '/news/category/logistics-guides',
    title: '鞋服仓配物流干货｜云仓与退货质检实务｜新亦源',
    description: '阅读鞋服云仓、退货质检与物流协同实务，获取贴近仓配运营现场的物流干货。',
    heroTitle: ['物流干货', '沉淀仓配实务'],
    intro: '围绕云仓履约、退货质检与物流协同，整理来自鞋服供应链一线的实务经验。',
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
    counterpartPath: '/news/category/industry-news',
    counterpartCategory: '行业资讯',
  },
]

export function getNewsCategoryPage(locale: NewsCategoryLocale, slug: string) {
  return NEWS_CATEGORY_PAGES.find((page) => page.locale === locale && page.slug === slug)
}

export function getNewsCategoryPageForCategory(locale: NewsCategoryLocale, category: string) {
  return NEWS_CATEGORY_PAGES.find((page) => page.locale === locale && page.category === category)
}

export function newsCategoryHref(locale: NewsCategoryLocale, category: string) {
  const page = getNewsCategoryPageForCategory(locale, category)
  if (page) return page.path
  const params = new URLSearchParams(locale === 'en' ? { category } : { cat: category })
  return `${locale === 'en' ? '/en/news' : '/news'}?${params}`
}
