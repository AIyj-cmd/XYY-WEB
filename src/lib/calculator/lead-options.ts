import { isValidContactPhone } from '@/lib/contact/validation'

export const calculatorLeadOptions = [
  { value: '需要挂装仓储', en: 'Hanging garment storage' },
  {
    value: '高退货深度质检翻新',
    en: 'Detailed inspection and reconditioning for high return volumes',
  },
  { value: '多门店 O2O 一盘货', en: 'Shared stock across online and physical stores' },
  { value: '大促弹性分仓', en: 'Extra warehouse capacity during peak sales' },
]
export const calculatorLeadTags = calculatorLeadOptions.map(({ value }) => value)

export function isValidCalculatorContact(value: string) {
  return isValidContactPhone(value) || /^[a-zA-Z][a-zA-Z0-9_-]{5,19}$/.test(value)
}
