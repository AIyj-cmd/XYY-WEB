import benchmarks from './benchmarks.json'
import { QUALITY_CLAIMS } from '../claims/quality'

export type MoneyRange = { min: number; max: number }
export type CalculatorTool = 'self_warehouse_vs_cloud' | 'return_depreciation'
export type Category =
  'womenswear' | 'menswear' | 'footwear' | 'underwear' | 'children' | 'streetwear'
export type WarehouseInput = {
  category: Category
  dailyOrders: number
  warehouseArea: number
  staffCount: number
  peakRatio: 2 | 3 | 5
}
export type ReturnInput = {
  monthlyOrders: number
  aov: number
  returnRate: number
  currentProcessHours: number
}
export type LegacyReturnInput = Omit<ReturnInput, 'currentProcessHours'> & {
  currentProcessDays: number
}
export type CalculatorInput = WarehouseInput | ReturnInput | LegacyReturnInput
export type WarehouseOutput = {
  rent: MoneyRange
  labor: MoneyRange
  idleCost: MoneyRange
  staffRedundancyCost: MoneyRange
  peakCost: MoneyRange
  errorCost: MoneyRange
  selfDispatchCost: MoneyRange
  selfWarehouseAnnualCost: MoneyRange
  cloudAnnualCost: MoneyRange
  annualSavings: MoneyRange
}
export type ReturnOutput = {
  monthlyReturnedValue: MoneyRange
  currentMonthlyDepreciation: MoneyRange
  cloudMonthlyDepreciation: MoneyRange
  monthlyDepreciation: MoneyRange
  annualDepreciation: MoneyRange
}

export const categoryPeakCostFactors = benchmarks.warehouse.categoryPeakCostFactors
export const returnRestockingHours = QUALITY_CLAIMS.returnTurnaround.rawValue

export const calculatorOptions = {
  categories: [
    'womenswear',
    'menswear',
    'footwear',
    'underwear',
    'children',
    'streetwear',
  ] as const,
  peakRatios: [2, 3, 5] as const,
  ranges: {
    dailyOrders: { min: 100, max: 50000 },
    warehouseArea: { min: 200, max: 30000 },
    staffCount: { min: 1, max: 300 },
    monthlyOrders: { min: 3000, max: 1000000 },
    aov: { min: 50, max: 5000 },
    returnRate: { min: 10, max: 80 },
    currentProcessDays: { min: 1, max: 15 },
    currentProcessHours: { min: 1, max: 360 },
  },
} as const
export const calculatorDefaults: {
  self_warehouse_vs_cloud: WarehouseInput
  return_depreciation: ReturnInput
} = {
  self_warehouse_vs_cloud: {
    category: 'womenswear',
    dailyOrders: 1000,
    warehouseArea: 3500,
    staffCount: 12,
    peakRatio: 3,
  },
  return_depreciation: { monthlyOrders: 30000, aov: 260, returnRate: 45, currentProcessHours: 120 },
}

export type ValidationResult =
  { valid: true; value: WarehouseInput | ReturnInput } | { valid: false; errors: string[] }

/** Reject unknown keys, coercion, non-finite values and fractional count fields. */
export function validateCalculatorInput(toolType: unknown, input: unknown): ValidationResult {
  if (toolType !== 'self_warehouse_vs_cloud' && toolType !== 'return_depreciation') {
    return { valid: false, errors: ['toolType'] }
  }
  if (!input || typeof input !== 'object' || Array.isArray(input))
    return { valid: false, errors: ['input'] }
  const data = input as Record<string, unknown>
  const fields =
    toolType === 'self_warehouse_vs_cloud'
      ? ['category', 'dailyOrders', 'warehouseArea', 'staffCount', 'peakRatio']
      : [
          'monthlyOrders',
          'aov',
          'returnRate',
          'currentProcessDays' in data ? 'currentProcessDays' : 'currentProcessHours',
        ]
  const errors = Object.keys(data).filter((key) => !fields.includes(key))
  for (const field of fields) {
    const value = data[field]
    if (field === 'category') {
      if (
        typeof value !== 'string' ||
        !calculatorOptions.categories.some((option) => option === value)
      )
        errors.push(field)
    } else if (field === 'peakRatio') {
      if (!calculatorOptions.peakRatios.some((option) => option === value)) errors.push(field)
    } else {
      const range = calculatorOptions.ranges[field as keyof typeof calculatorOptions.ranges]
      if (
        typeof value !== 'number' ||
        !Number.isFinite(value) ||
        value < range.min ||
        value > range.max ||
        ([
          'dailyOrders',
          'staffCount',
          'monthlyOrders',
          'currentProcessDays',
          'currentProcessHours',
        ].includes(field) &&
          !Number.isInteger(value))
      )
        errors.push(field)
    }
  }
  if (errors.length) return { valid: false, errors }
  if (toolType === 'return_depreciation' && 'currentProcessDays' in data) {
    const { currentProcessDays, ...rest } = data
    return {
      valid: true,
      value: { ...rest, currentProcessHours: (currentProcessDays as number) * 24 } as ReturnInput,
    }
  }
  return { valid: true, value: data as WarehouseInput | ReturnInput }
}

const scale = (range: MoneyRange, factor: number): MoneyRange => ({
  min: range.min * factor,
  max: range.max * factor,
})
const product = (a: MoneyRange, b: MoneyRange): MoneyRange => ({
  min: a.min * b.min,
  max: a.max * b.max,
})
const sum = (...ranges: MoneyRange[]): MoneyRange =>
  ranges.reduce((a, b) => ({ min: a.min + b.min, max: a.max + b.max }), { min: 0, max: 0 })

const tieredAnnualCost = (
  tiers: (MoneyRange & { maxDailyOrders: number })[],
  dailyOrders: number
) => {
  let previousMax = 0
  let min = 0
  let max = 0
  for (const tier of tiers) {
    const orders = Math.max(0, Math.min(dailyOrders, tier.maxDailyOrders) - previousMax)
    min += orders * tier.min
    max += orders * tier.max
    previousMax = tier.maxDailyOrders
  }
  return scale({ min, max }, 365)
}

export function calculateCalculator(
  toolType: 'self_warehouse_vs_cloud',
  input: WarehouseInput
): WarehouseOutput
export function calculateCalculator(
  toolType: 'return_depreciation',
  input: ReturnInput | LegacyReturnInput
): ReturnOutput
export function calculateCalculator(
  toolType: CalculatorTool,
  input: CalculatorInput
): WarehouseOutput | ReturnOutput
export function calculateCalculator(
  toolType: CalculatorTool,
  input: CalculatorInput
): WarehouseOutput | ReturnOutput {
  const validated = validateCalculatorInput(toolType, input)
  if (!validated.valid) throw new Error(`Invalid calculator input: ${validated.errors.join(', ')}`)
  if (toolType === 'self_warehouse_vs_cloud') {
    const { category, dailyOrders, warehouseArea, staffCount, peakRatio } =
      validated.value as WarehouseInput
    const config = benchmarks.warehouse
    const rent = scale(config.rentPerSqmMonth, warehouseArea * 12)
    const labor = scale(config.staffMonthlyCost, staffCount * 12)
    const idleCost = product(rent, config.idleRatio)
    const staffRedundancyCost = product(labor, config.staffRedundancyRatio)
    const peakCost = scale(
      product(config.peakDaysPerYear, config.peakExtraCostPerOrder),
      dailyOrders * (peakRatio - 1) * config.categoryPeakCostFactors[category]
    )
    const errorCost = scale(product(config.errorRate, config.errorLossPerOrder), dailyOrders * 365)
    const selfDispatchCost = tieredAnnualCost(config.selfDispatchUnitCostTiers, dailyOrders)
    const selfWarehouseAnnualCost = sum(rent, labor, peakCost, errorCost, selfDispatchCost)
    const cloudAnnualCost = tieredAnnualCost(config.cloudUnitCostTiers, dailyOrders)
    const annualSavings = {
      min: selfWarehouseAnnualCost.min - cloudAnnualCost.max,
      max: selfWarehouseAnnualCost.max - cloudAnnualCost.min,
    }
    return {
      rent,
      labor,
      idleCost,
      staffRedundancyCost,
      peakCost,
      errorCost,
      selfDispatchCost,
      selfWarehouseAnnualCost,
      cloudAnnualCost,
      annualSavings,
    }
  }
  const { monthlyOrders, aov, returnRate, currentProcessHours } = validated.value as ReturnInput
  const value = monthlyOrders * (returnRate / 100) * aov
  const monthlyReturnedValue = { min: value, max: value }
  const currentMonthlyDepreciation = scale(
    benchmarks.returnDepreciation.dailyRate,
    value * (currentProcessHours / 24)
  )
  const cloudMonthlyDepreciation = scale(
    benchmarks.returnDepreciation.dailyRate,
    value * (returnRestockingHours / 24)
  )
  const monthlyDepreciation = scale(
    benchmarks.returnDepreciation.dailyRate,
    value * (Math.max(0, currentProcessHours - returnRestockingHours) / 24)
  )
  return {
    monthlyReturnedValue,
    currentMonthlyDepreciation,
    cloudMonthlyDepreciation,
    monthlyDepreciation,
    annualDepreciation: scale(monthlyDepreciation, 12),
  }
}
