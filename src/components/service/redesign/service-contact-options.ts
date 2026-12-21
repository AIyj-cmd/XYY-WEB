import type { SiteLocale } from '@/i18n/routes'

interface Link {
  href: string
  label: string
}

export function regionalServiceLinks(locale: SiteLocale) {
  return locale === 'zh-CN'
    ? [
        { href: '/xiefu-yuncang', label: '了解鞋服云仓' },
        { href: '/tuihuo-zhijian', label: '了解退货质检' },
      ]
    : []
}

export function serviceContactOptions(
  locale: SiteLocale,
  precedingLinks: Link[] = [],
  labels?: { cases: string; services: string }
) {
  const english = locale === 'en'
  return {
    reveal: 'service' as const,
    preparationAriaLabel: english ? 'Information to prepare before consultation' : undefined,
    secondaryLinks: [
      ...precedingLinks,
      {
        href: english ? '/en/cases' : '/cases',
        label: labels?.cases ?? (english ? 'View cases' : '查看合作案例'),
      },
      {
        href: english ? '/en/services' : '/product',
        label: labels?.services ?? (english ? 'Explore services' : '查看全部仓配服务'),
      },
    ],
  }
}
