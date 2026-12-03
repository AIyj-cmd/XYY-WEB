import benchmarks from './benchmarks.json'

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
  currentProcessDays: number
}
export type CalculatorInput = WarehouseInput | ReturnInput
export type WarehouseOutput = {
  rent: MoneyRange
  labor: MoneyRange
  idleCost: MoneyRange
  staffRedundancyCost: MoneyRange
  peakCost: MoneyRange
  errorCost: MoneyRange
  selfWarehouseAnnualCost: MoneyRange
  cloudAnnualCost: MoneyRange
  annualSavings: MoneyRange
}
export type ReturnOutput = {
  monthlyReturnedValue: MoneyRange
  monthlyDepreciation: MoneyRange
  annualDepreciation: MoneyRange
}

export const categoryPeakCostFactors = benchmarks.warehouse.categoryPeakCostFactors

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
    currentProcessDays: { min: 2, max: 15 },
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
  return_depreciation: { monthlyOrders: 30000, aov: 260, returnRate: 45, currentProcessDays: 5 },
}

export type ValidationResult =
  { valid: true; value: CalculatorInput } | { valid: false; errors: string[] }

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
      : ['monthlyOrders', 'aov', 'returnRate', 'currentProcessDays']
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
        (['dailyOrders', 'staffCount', 'monthlyOrders', 'currentProcessDays'].includes(field) &&
          !Number.isInteger(value))
      )
        errors.push(field)
    }
  }
  return errors.length ? { valid: false, errors } : { valid: true, value: data as CalculatorInput }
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

export function calculateCalculator(
  toolType: 'self_warehouse_vs_cloud',
  input: WarehouseInput
): WarehouseOutput
export function calculateCalculator(
  toolType: 'return_depreciation',
  input: ReturnInput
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
    const selfWarehouseAnnualCost = sum(rent, labor, peakCost, errorCost)
    const tier = config.cloudUnitCostTiers.find((item) => dailyOrders <= item.maxDailyOrders)!
    const cloudAnnualCost = scale(tier, dailyOrders * 365)
    const annualSavings = {
      min: Math.max(0, selfWarehouseAnnualCost.min - cloudAnnualCost.max),
      max: Math.max(0, selfWarehouseAnnualCost.max - cloudAnnualCost.min),
    }
    return {
      rent,
      labor,
      idleCost,
      staffRedundancyCost,
      peakCost,
      errorCost,
      selfWarehouseAnnualCost,
      cloudAnnualCost,
      annualSavings,
    }
  }
  const { monthlyOrders, aov, returnRate, currentProcessDays } = validated.value as ReturnInput
  const value = monthlyOrders * (returnRate / 100) * aov
  const monthlyReturnedValue = { min: value, max: value }
  const monthlyDepreciation = scale(
    benchmarks.returnDepreciation.dailyRate,
    value * Math.max(0, currentProcessDays - benchmarks.returnDepreciation.referenceProcessDays)
  )
  return {
    monthlyReturnedValue,
    monthlyDepreciation,
    annualDepreciation: scale(monthlyDepreciation, 12),
  }
}
