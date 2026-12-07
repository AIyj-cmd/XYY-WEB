import type { SiteLocale } from '../../i18n/routes'
import type { MoneyRange } from './model'

const currencyNumber = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 1 })

export function formatMoneyRange(range: MoneyRange, locale: SiteLocale = 'zh-CN'): string {
  if (range.min === 0 && range.max === 0) return locale === 'en' ? '0 CNY' : '0 元'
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

export function formatHours(hours: number, locale: SiteLocale = 'zh-CN'): string {
  return `${hours} ${locale === 'en' ? (hours === 1 ? 'hour' : 'hours') : '小时'}`
}

export function formatTurnaroundComparison(
  current: number,
  reference: number,
  locale: SiteLocale = 'zh-CN'
): string {
  const difference = current - reference
  if (difference === 0)
    return locale === 'en' ? `Both restock in ${reference} hours` : `双方均在 ${reference} 小时上架`
  const duration = formatHours(Math.abs(difference), locale)
  if (difference > 0)
    return locale === 'en' ? `XINYIYUAN is ${duration} faster` : `新亦源提前 ${duration}`
  return locale === 'en'
    ? `Your warehouse or provider is ${duration} faster`
    : `您的仓库或服务商提前 ${duration}`
}
