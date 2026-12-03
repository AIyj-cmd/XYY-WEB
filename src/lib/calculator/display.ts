import type { SiteLocale } from '../../i18n/routes'
import type { MoneyRange } from './model'

const currencyNumber = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 1 })

export function formatMoneyRange(range: MoneyRange, locale: SiteLocale = 'zh-CN'): string {
  const useTenThousand = range.max >= 10000
  const unit = useTenThousand ? 10000 : 1
  const step = useTenThousand ? 1000 : 1
  const low = (Math.floor(range.min / step) * step) / unit
  const high = (Math.ceil(range.max / step) * step) / unit
  if (locale === 'en') {
    return `${currencyNumber.format(low * unit)} – ${currencyNumber.format(high * unit)} CNY`
  }
  return `${currencyNumber.format(low)} – ${currencyNumber.format(high)} ${useTenThousand ? '万元' : '元'}`
}

export function formatDays(days: number, locale: SiteLocale = 'zh-CN'): string {
  return `${days} ${locale === 'en' ? (days === 1 ? 'day' : 'days') : '天'}`
}
