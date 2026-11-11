import type { FaqItem } from '@/data/service'
import type { ServicePageContent } from '@/lib/directus-content-queries'

const additions: Record<string, FaqItem[]> = {
  'xiefu-yuncang': [
    {
      q: '品牌入仓一件代发需要自有货品吗？',
      a: '需要品牌自有或已备好的货品入仓。服务围绕入库、库存、订单拣配和退货处理展开，不提供无货源找货。',
    },
    {
      q: '服装仓储外包包含哪些工作？',
      a: '可围绕货品入库、存储、库存管理、订单拣货打包和退货处理沟通，实际分工与作业范围按项目确认。',
    },
    {
      q: '咨询鞋服云仓合作前需要准备什么？',
      a: '可先梳理商品品类、款色码和库存、销售渠道、订单情况、入仓计划及退货处理要求，便于沟通作业与系统对接范围。',
    },
  ],
  'zhibo-cangpei': [
    {
      q: '抖音直播仓配合作前要准备什么？',
      a: '可先准备货品和库存清单、直播排期、预计订单、平台对接需求、包材及退货处理规则，具体安排按项目沟通。',
    },
    {
      q: '直播订单集中后如何衔接库存和退货？',
      a: '可提前核对库存和场次计划，按订单组织拣配；退货回仓后按确认规则质检、整理或修复，再确定商品去向。',
    },
  ],
}

export function chineseEditorial(
  slug: string,
  content: ServicePageContent,
  source: ServicePageContent,
  faqs: FaqItem[],
  sourceFaqs: FaqItem[]
) {
  const reviewed = Boolean(
    content.h1 &&
    content.contentDesc &&
    content.features.length &&
    content.h1 === source.h1 &&
    content.contentDesc === source.contentDesc &&
    JSON.stringify(content.features) === JSON.stringify(source.features)
  )
  const sameFaqs =
    faqs.length > 0 &&
    faqs.length === sourceFaqs.length &&
    faqs.every((item, index) => item.q === sourceFaqs[index]?.q && item.a === sourceFaqs[index]?.a)
  const extra = reviewed && sameFaqs ? (additions[slug] ?? []) : []
  return {
    reviewed,
    faqs: [...faqs, ...extra.filter(({ q }) => !faqs.some((item) => item.q === q))],
  }
}
