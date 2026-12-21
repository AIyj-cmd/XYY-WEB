import { caseClaim, caseNumberFormat, publishedSource } from './shared'

function annualVolume(index: number, operation: string, minimum: number, maximum: number) {
  return caseClaim(
    `meiyi_annual_${operation}_range`,
    `${caseNumberFormat.format(minimum)}–${caseNumberFormat.format(maximum)}`,
    `${minimum}–${maximum}`,
    'units/year',
    `MEIYI annual ${operation} volume`,
    publishedSource('meiyi', `stats[${index}]`)
  )
}

export const MEIYI_CASE_CLAIMS = {
  meiyiAnnualDispatch: annualVolume(0, 'dispatch', 1000000, 1500000),
  meiyiAnnualInspection: annualVolume(1, 'inspection', 1200000, 2000000),
  meiyiAnnualPutaway: annualVolume(2, 'putaway', 1300000, 1800000),
  meiyiAnnualPacking: annualVolume(3, 'packing', 800000, 1600000),
} as const
