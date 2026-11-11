import * as seo from '@/lib/seo'
import type { SiteLocale } from '@/i18n/routes'
import type { ServicePageContent } from '@/lib/directus-content-queries'
import type { FaqItem } from '@/data/service'
export function serviceSchemas(
  locale: SiteLocale,
  localizedPath: string,
  visibleContent: ServicePageContent,
  description: string,
  faqs: FaqItem[]
) {
  const breadcrumbSchema = seo.createBreadcrumbSchema([
    { name: locale === 'en' ? 'Home' : '首页', path: locale === 'en' ? '/en' : '/' },
    {
      name: locale === 'en' ? 'Services' : '产品服务',
      path: locale === 'en' ? '/en/services' : '/product',
    },
    { name: visibleContent.breadcrumbLabel, path: localizedPath },
  ])
  const serviceSchema = seo.createServiceSchema({
    name: visibleContent.h1,
    description: description,
    path: localizedPath,
    providerName:
      locale === 'en' ? 'Guangzhou XINYIYUAN Supply Chain Management Co., Ltd.' : undefined,
    countryName: locale === 'en' ? 'China' : undefined,
  })
  const faqSchema = seo.createFaqSchema(faqs)
  return [breadcrumbSchema, serviceSchema, faqSchema]
}
