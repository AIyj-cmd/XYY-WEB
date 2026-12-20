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
import { CLAIM_TEXT } from '@/lib/claims'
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
            '新亦源鞋服云仓面向规模型鞋服品牌，提供入仓建档、款色码精细管理、全渠道一盘货发货、门店补货和退货质检处理等专用仓配服务，具体作业范围按项目沟通。',
        }
      : locale === 'zh-CN' && slug === 'houzheng-xiufu' && content.h1 && content.h1 === source.h1
        ? {
            ...displayContent,
            h1: '服装后整与瑕疵修复',
          }
        : (english?.content ?? displayContent)
  const visibleFaqs =
    english?.faqs ??
    (editorial ? [...publicFaqs, ...editorial.faqs.slice(displayFaqs.length)] : publicFaqs)
  const metadata = serviceSeoMetadata(locale, slug, visibleContent)
  if (locale === 'zh-CN' && slug === 'xiefu-yuncang') {
    if (content.title && content.title === title)
      metadata.title = '鞋服云仓｜全渠道一盘货与款色码仓配｜新亦源'
    if (content.description && content.description === description)
      metadata.description =
        '新亦源鞋服云仓专注鞋服品牌仓配，提供款色码精细管理、B2C+B2B+O2O全渠道一盘货、门店补货、退货质检与后整修复服务。可根据货品、订单与退货需求沟通仓配合作方案。'
  }
  if (locale === 'zh-CN' && slug === 'kuajing-yuncang') {
    if (content.title && content.title === title)
      metadata.title = '跨境云仓｜国内备货、质检与换标包装｜新亦源'
    if (content.description && content.description === description)
      metadata.description =
        '新亦源跨境云仓为跨境出海品牌提供国内端仓储、项目质检、换标换包装与退货整理服务，可协同EMS及跨境专线资源；运输与清关责任以合同约定为准。'
  }
  if (locale === 'zh-CN' && slug === 'houzheng-xiufu') {
    if (content.title && content.title === title)
      metadata.title = `服装后整与瑕疵修复｜9大修复专区，成功率${CLAIM_TEXT.repairSuccessRate}｜新亦源`
    if (content.description && content.description === description)
      metadata.description =
        '新亦源为服装及鞋服品牌提供服装后整修复与瑕疵翻新服务，涵盖清污、缝补、配饰、熨烫和标识处理，完成后按品牌标准进行二次质检。'
  }
  return { editorial, visibleContent, visibleFaqs, metadata }
}
