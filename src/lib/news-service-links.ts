import type { SiteLocale } from '@/i18n/routes'

export type NewsServiceLink = {
  href: string
  anchor: string
  context: string
}

type LinkRule = NewsServiceLink & {
  keywords: RegExp
  priority: number
}

const ZH_RULES: readonly LinkRule[] = [
  {
    href: '/zhibo-cangpei',
    anchor: '直播电商仓配',
    context: '了解大促爆单弹性产能、多平台库存同步与播后退货处理。',
    keywords: /zhibo|douyin|livestream|直播|抖音|爆单|大促/i,
    priority: 10,
  },
  {
    href: '/tuihuo-zhijian',
    anchor: '服装退货质检',
    context: '查看退货拆包、A/B+/B-/C 分级判定与二次上架流程。',
    keywords: /tuihuo|return|quality|inspect|质检|退货|分级|二次上架/i,
    priority: 9,
  },
  {
    href: '/houzheng-xiufu',
    anchor: '服装瑕疵修复',
    context: '了解清污、熨烫、缝补、换标及鞋类后整翻新专区。',
    keywords: /refurbish|repair|xiufu|garment-care|翻新|修复|后整|熨烫|清污|瑕疵/i,
    priority: 9,
  },
  {
    href: '/kuajing-yuncang',
    anchor: '跨境出海仓配服务',
    context: '了解国内备货、项目质检、换标包装与跨境退货整理。',
    keywords: /cross-border|kuajing|chwe|export|跨境|出海/i,
    priority: 9,
  },
  {
    href: '/huadong-xiefu-yuncang',
    anchor: '华东鞋服云仓',
    context: '查看上海青浦、昆山、合肥仓网布局与长三角协同方案。',
    keywords: /huadong|east-china|shanghai|kunshan|hefei|华东|上海|昆山|合肥|长三角/i,
    priority: 8,
  },
  {
    href: '/huanan-xiefu-yuncang',
    anchor: '华南鞋服云仓',
    context: '查看广州、东莞、佛山、肇庆仓网及珠三角鞋服发货方案。',
    keywords:
      /huanan|south-china|guangzhou|dongguan|foshan|zhaoqing|prd|xingtai|华南|珠三角|广州|东莞|佛山|肇庆|番禺|兴泰/i,
    priority: 8,
  },
  {
    href: '/b2b-mendian-cangpei',
    anchor: 'B2B门店仓配',
    context: '了解连锁门店补货、分色分码分货与随箱明细协同。',
    keywords: /b2b|mendian|retail|store|门店|补货|分货|连锁|批发/i,
    priority: 8,
  },
  {
    href: '/tools/loss-calculator',
    anchor: '鞋服仓配损耗测算',
    context: '在线估算自建仓与云仓年度成本及退货延迟上架贬值损耗。',
    keywords:
      /chengben|jiangben|cost|loss|return|tuihuo|selection|acceptance|onboarding|sla|成本|降本|损耗|选仓|自建仓|退货|验收|报价/i,
    priority: 7,
  },
  {
    href: '/xiefu-yuncang',
    anchor: '鞋服云仓',
    context: '了解 B2C、B2B、O2O 全渠道一盘货与鞋服专用仓配方案。',
    keywords:
      /xiefu|fuzhuang|yuncang|wangdian|apparel|warehouse|tracking|logistics|云仓|鞋服|女装|发货|入仓|物流|仓配/i,
    priority: 5,
  },
]

const EN_RULES: readonly LinkRule[] = [
  {
    href: '/en/east-china-fulfillment',
    anchor: 'East China warehouse',
    context:
      'Explore Shanghai Qingpu, Kunshan and Hefei warehouse locations and regional fulfillment.',
    keywords: /east-china|east china|shanghai|kunshan|hefei|yangtze/i,
    priority: 10,
  },
  {
    href: '/en/cross-border-fulfillment',
    anchor: 'China apparel fulfillment',
    context: 'See China-based apparel warehousing, QC inspection, relabeling and export prep.',
    keywords: /cross-border|export|chwe|overseas|shopify|tiktok|international/i,
    priority: 9,
  },
  {
    href: '/en/south-china-fulfillment',
    anchor: 'South China apparel fulfillment',
    context: 'Review Guangzhou, Dongguan, Foshan and Zhaoqing apparel warehouse coverage.',
    keywords: /south-china|south china|guangzhou|guangdong|dongguan|foshan|zhaoqing|xingtai|yungu/i,
    priority: 8,
  },
  {
    href: '/en/livestream-fulfillment',
    anchor: 'livestream apparel fulfillment',
    context:
      'See flexible capacity for livestream peaks, inventory sync and post-campaign returns.',
    keywords: /livestream|douyin|peak|campaign|promotion/i,
    priority: 9,
  },
  {
    href: '/en/returns-inspection',
    anchor: 'apparel returns inspection',
    context: 'Review A, B+, B- and C grading workflows and re-listing turnaround.',
    keywords: /return|inspect|quality|grade|re-list/i,
    priority: 9,
  },
  {
    href: '/en/garment-care',
    anchor: 'garment care and repair',
    context: 'Explore stain removal, pressing, stitching, relabeling and footwear care.',
    keywords: /repair|refurbish|care|pressing|stitching/i,
    priority: 9,
  },
  {
    href: '/en/retail-distribution',
    anchor: 'apparel retail distribution',
    context: 'See store replenishment, style-colour-size allocation and ERP coordination.',
    keywords: /retail|store|b2b|wholesale|replenish/i,
    priority: 8,
  },
  {
    href: '/en/tools/loss-calculator',
    anchor: 'warehouse loss calculator',
    context: 'Estimate in-house vs. outsourced warehouse costs and delayed-return value loss.',
    keywords: /cost|loss|return|warehouse|20q|selection|strategy|growth|tracking/i,
    priority: 7,
  },
  {
    href: '/en/apparel-fulfillment',
    anchor: 'apparel fulfillment in China',
    context: 'Coordinate B2C, B2B and O2O apparel inventory and dispatch across China.',
    keywords: /apparel|fulfil|logistics|supply-chain|warehouse|fashion/i,
    priority: 5,
  },
]

export const CANONICAL_SERVICE_ANCHORS = {
  'zh-CN': Object.fromEntries(ZH_RULES.map(({ href, anchor }) => [href, anchor])),
  en: Object.fromEntries(EN_RULES.map(({ href, anchor }) => [href, anchor])),
} as const

export function resolveNewsServiceLinks(
  input: { slug: string; title?: string; summary?: string; category?: string },
  locale: SiteLocale,
  maxLinks = 3
): NewsServiceLink[] {
  const rules = locale === 'en' ? EN_RULES : ZH_RULES
  const haystack = [input.slug, input.title ?? '', input.summary ?? '', input.category ?? ''].join(
    ' '
  )
  const matched = rules
    .filter((rule) => rule.keywords.test(haystack))
    .sort((a, b) => b.priority - a.priority)
    .map(({ href, anchor, context }) => ({ href, anchor, context }))

  const seen = new Set(matched.map((item) => item.href))
  const fallbackHrefs =
    locale === 'en'
      ? ['/en/apparel-fulfillment', '/en/tools/loss-calculator']
      : ['/xiefu-yuncang', '/tools/loss-calculator']

  for (const href of fallbackHrefs) {
    if (matched.length >= 2) break
    if (seen.has(href)) continue
    const rule = rules.find((candidate) => candidate.href === href)
    if (rule) {
      matched.push({ href: rule.href, anchor: rule.anchor, context: rule.context })
      seen.add(href)
    }
  }

  return matched.slice(0, maxLinks)
}
