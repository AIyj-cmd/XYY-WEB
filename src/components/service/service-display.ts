import type { FaqItem } from '@/data/service'
import type { ServicePageContent } from '@/lib/directus-content-queries'
import type { SiteLocale } from '@/i18n/routes'
import { toEastPublicCopy } from '@/components/service/redesign/east-public-copy'
import { toLivePublicCopy } from '@/components/service/redesign/live-public-copy'
import { toSouthPublicCopy } from '@/components/service/redesign/south-public-copy'
import { toB2bPublicCopy } from '@/components/service/redesign/b2b-public-copy'
import { toFootwearPublicCopy } from '@/components/service/footwear/public-copy'
import { translateReviewedService } from '@/i18n/service-sources'
import { ENGLISH_SERVICE_SOURCES } from '@/i18n/service-source-catalog'
import { serviceSeoMetadata } from '@/lib/english-seo'
import { chineseEditorial } from '@/components/service/editorial-zh'

export function resolveServiceDisplay({
  slug,
  locale,
  presentation,
  content,
  displayFaqs,
  source,
  faqs,
}: {
  slug: string
  locale: SiteLocale
  presentation: string
  content: ServicePageContent
  displayFaqs: FaqItem[]
  source: ServicePageContent
  faqs: FaqItem[]
}) {
  const { title, description, heroDesc } = source
  const editorial =
    locale === 'zh-CN' ? chineseEditorial(slug, content, source, displayFaqs, faqs) : undefined
  const publicCopy =
    slug === 'huanan-xiefu-yuncang' && presentation === 'south'
      ? toSouthPublicCopy(content, displayFaqs)
      : slug === 'huadong-xiefu-yuncang' && presentation === 'east'
        ? toEastPublicCopy(content, displayFaqs)
        : slug === 'zhibo-cangpei' && presentation === 'live'
          ? toLivePublicCopy(content, displayFaqs)
          : slug === 'b2b-mendian-cangpei' && presentation === 'b2b'
            ? toB2bPublicCopy(content, displayFaqs)
            : slug === 'xiefu-yuncang' && presentation === 'footwear'
              ? toFootwearPublicCopy(content, displayFaqs)
              : undefined
  const displayContent = publicCopy?.content ?? content
  const publicFaqs = publicCopy?.faqs ?? displayFaqs
  const english =
    locale === 'en' && ENGLISH_SERVICE_SOURCES[slug]
      ? translateReviewedService(ENGLISH_SERVICE_SOURCES[slug], content, displayFaqs)
      : undefined
  const visibleContent =
    locale === 'zh-CN' &&
    slug === 'xiefu-yuncang' &&
    editorial?.reviewed &&
    content.heroDesc &&
    content.heroDesc === heroDesc
      ? {
          ...displayContent,
          heroDesc:
            '新亦源为鞋服品牌提供入仓、库存管理、电商订单发货、门店补货和退货处理等仓配服务。服装云仓、电商云仓和鞋服仓储都是这一服务的不同称呼，具体作业范围按项目沟通。',
        }
      : (english?.content ?? displayContent)
  const visibleFaqs =
    english?.faqs ??
    (editorial ? [...publicFaqs, ...editorial.faqs.slice(displayFaqs.length)] : publicFaqs)
  const metadata = serviceSeoMetadata(locale, slug, visibleContent)
  if (locale === 'zh-CN' && slug === 'xiefu-yuncang') {
    if (content.title && content.title === title)
      metadata.title = '鞋服云仓服务｜服装仓储与电商代发｜新亦源'
    if (content.description && content.description === description)
      metadata.description =
        '新亦源为鞋服品牌提供服装仓储、电商订单代发、门店补货、退货质检与后整修复服务，支持款色码管理和多渠道库存协同。可根据货品、订单与退货需求沟通仓配合作方案。'
  }
  if (
    locale === 'zh-CN' &&
    slug === 'houzheng-xiufu' &&
    content.description &&
    content.description === description
  ) {
    metadata.description =
      '新亦源为鞋服品牌提供服装瑕疵修复与退货商品后整服务，涵盖清污、缝补、配饰、熨烫和标识处理，完成后按品牌标准进行二次质检。'
  }
  return { editorial, visibleContent, visibleFaqs, metadata }
}
