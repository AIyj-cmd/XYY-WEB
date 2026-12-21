import { caseClaim, caseNumberFormat, publishedSource } from './shared'

const brands = { ur: 'UR', maxrieny: 'MAXRIENY', xingmian: 'Xingmian' } as const
const metrics = {
  total_inventory: ['units', 'total inventory'],
  sku_count: ['SKUs', 'SKU count'],
  warehouse_area: ['sq m', 'warehouse area'],
  daily_inbound: ['units/day', 'average daily inbound volume'],
  peak_b2c: ['units/day', 'peak B2C volume'],
  average_daily_b2c: ['units/day', 'average daily B2C volume'],
  average_daily_b2b: ['units/day', 'average daily B2B volume'],
  average_daily_returns: ['units/day', 'average daily returns volume'],
  peak_b2b: ['units/day', 'peak B2B volume'],
} as const

export function publishedWarehouseStats(slug: keyof typeof brands) {
  return (index: number, metric: keyof typeof metrics, value: number) => {
    const [unit, scope] = metrics[metric]
    return caseClaim(
      `${slug}_${metric}`,
      `${caseNumberFormat.format(value)}+`,
      value,
      unit,
      `${brands[slug]} ${scope}`,
      publishedSource(slug, `stats[${index}]`)
    )
  }
}
