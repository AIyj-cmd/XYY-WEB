import { describe, expect, it } from 'vitest'
import { formatMoneyRange } from '../../src/lib/calculator/display'
import {
  calculateCalculator,
  calculatorDefaults,
  calculatorOptions,
  categoryPeakCostFactors,
  returnRestockingHours,
  validateCalculatorInput,
} from '../../src/lib/calculator/model'

describe('calculator model', () => {
  it('keeps embedded hidden costs out of the total and compares ranges conservatively', () => {
    const result = calculateCalculator(
      'self_warehouse_vs_cloud',
      calculatorDefaults.self_warehouse_vs_cloud
    )
    expect(result.selfWarehouseAnnualCost.min).toBeCloseTo(
      result.rent.min +
        result.labor.min +
        result.peakCost.min +
        result.errorCost.min +
        result.selfDispatchCost.min
    )
    expect(result.idleCost.max).toBeLessThanOrEqual(result.rent.max)
    expect(result.staffRedundancyCost.max).toBeLessThanOrEqual(result.labor.max)
    expect(result.annualSavings).toEqual({
      min: result.selfWarehouseAnnualCost.min - result.cloudAnnualCost.max,
      max: result.selfWarehouseAnnualCost.max - result.cloudAnnualCost.min,
    })
  })
  it('uses a peak-reserved area example with a conservative positive range', () => {
    const defaults = calculatorDefaults.self_warehouse_vs_cloud
    expect(defaults.warehouseArea).toBe(3500)
    const result = calculateCalculator('self_warehouse_vs_cloud', defaults)
    expect(result.selfWarehouseAnnualCost.min).toBeGreaterThan(result.cloudAnnualCost.max)
  })
  it('applies each illustrative category factor only to temporary peak operations', () => {
    const defaults = calculatorDefaults.self_warehouse_vs_cloud
    const baseline = calculateCalculator('self_warehouse_vs_cloud', defaults)
    expect(new Set(Object.values(categoryPeakCostFactors)).size).toBe(6)
    for (const category of calculatorOptions.categories) {
      const result = calculateCalculator('self_warehouse_vs_cloud', { ...defaults, category })
      expect(result.peakCost.min).toBeCloseTo(
        baseline.peakCost.min * categoryPeakCostFactors[category]
      )
      expect(result.peakCost.max).toBeCloseTo(
        baseline.peakCost.max * categoryPeakCostFactors[category]
      )
      expect(result.rent).toEqual(baseline.rent)
      expect(result.labor).toEqual(baseline.labor)
      expect(result.errorCost).toEqual(baseline.errorCost)
      expect(result.cloudAnnualCost).toEqual(baseline.cloudAnnualCost)
    }
  })
  it('uses progressive tiers without drops and keeps the conservative saving positive', () => {
    const defaults = {
      ...calculatorDefaults.self_warehouse_vs_cloud,
      warehouseArea: 200,
      staffCount: 1,
      peakRatio: 2 as const,
    }
    for (const boundary of [500, 2000, 10000]) {
      const at = calculateCalculator('self_warehouse_vs_cloud', {
        ...defaults,
        dailyOrders: boundary,
      })
      const after = calculateCalculator('self_warehouse_vs_cloud', {
        ...defaults,
        dailyOrders: boundary + 1,
      })
      expect(after.cloudAnnualCost.min).toBeGreaterThan(at.cloudAnnualCost.min)
      expect(after.selfDispatchCost.min).toBeGreaterThan(at.selfDispatchCost.min)
    }
    for (const dailyOrders of [100, 500, 501, 2000, 2001, 10000, 10001, 20000, 50000]) {
      const result = calculateCalculator('self_warehouse_vs_cloud', { ...defaults, dailyOrders })
      expect(result.selfWarehouseAnnualCost.min).toBeGreaterThan(result.cloudAnnualCost.max)
      expect(result.annualSavings.min).toBeCloseTo(
        result.selfWarehouseAnnualCost.min - result.cloudAnnualCost.max
      )
      expect(result.annualSavings.max).toBeCloseTo(
        result.selfWarehouseAnnualCost.max - result.cloudAnnualCost.min
      )
    }
    const at = calculateCalculator('self_warehouse_vs_cloud', { ...defaults, dailyOrders: 501 })
    expect(at.cloudAnnualCost.min).toBeCloseTo((500 * 5.2 + 4.2) * 365)
    expect(at.selfDispatchCost.min).toBeCloseTo((500 * 6 + 5.6) * 365)
  })
  it('estimates return depreciation relative to a one-day scenario', () => {
    const result = calculateCalculator(
      'return_depreciation',
      calculatorDefaults.return_depreciation
    )
    expect(result.monthlyReturnedValue).toEqual({ min: 3510000, max: 3510000 })
    expect(result.currentMonthlyDepreciation).toEqual({ min: 105300, max: 175500 })
    expect(result.cloudMonthlyDepreciation).toEqual({ min: 21060, max: 35100 })
    expect(result.monthlyDepreciation.min).toBeCloseTo(84240)
    expect(result.monthlyDepreciation.max).toBeCloseTo(140400)
    expect(result.annualDepreciation.min).toBeCloseTo(result.monthlyDepreciation.min * 12)
  })
  it('accepts a one-day return process with no depreciation difference', () => {
    const input = { ...calculatorDefaults.return_depreciation, currentProcessHours: 24 }
    expect(validateCalculatorInput('return_depreciation', input).valid).toBe(true)
    const result = calculateCalculator('return_depreciation', input)
    expect(result.currentMonthlyDepreciation).toEqual(result.cloudMonthlyDepreciation)
    expect(result.monthlyDepreciation).toEqual({ min: 0, max: 0 })
    expect(result.annualDepreciation).toEqual({ min: 0, max: 0 })
    expect(formatMoneyRange(result.monthlyDepreciation)).toBe('0 元')
    expect(formatMoneyRange(result.annualDepreciation, 'en')).toBe('0 CNY')
    for (const currentProcessHours of [0, 1.5, 361, NaN, Infinity]) {
      expect(
        validateCalculatorInput('return_depreciation', { ...input, currentProcessHours }).valid
      ).toBe(false)
    }
  })
  it.each([12, 24, 25, 36, 48, 360])('calculates each loss at %i hours', (hours) => {
    const input = { ...calculatorDefaults.return_depreciation, currentProcessHours: hours }
    const result = calculateCalculator('return_depreciation', input)
    expect(returnRestockingHours).toBe(24)
    expect(result.currentMonthlyDepreciation.min).toBeCloseTo((3510000 * 0.006 * hours) / 24)
    expect(result.cloudMonthlyDepreciation.min).toBeCloseTo(3510000 * 0.006)
    expect(result.monthlyDepreciation.min).toBeCloseTo(
      (3510000 * 0.006 * Math.max(0, hours - 24)) / 24
    )
    expect(result.annualDepreciation.max).toBeCloseTo(
      ((3510000 * 0.01 * Math.max(0, hours - 24)) / 24) * 12
    )
  })
  it('normalizes legacy days and rejects mixed, missing or invalid process inputs', () => {
    const { currentProcessHours, ...base } = calculatorDefaults.return_depreciation
    for (const currentProcessDays of [1, 5, 15]) {
      const legacy = { ...base, currentProcessDays }
      expect(validateCalculatorInput('return_depreciation', legacy)).toEqual({
        valid: true,
        value: { ...base, currentProcessHours: currentProcessDays * 24 },
      })
      expect(calculateCalculator('return_depreciation', legacy)).toEqual(
        calculateCalculator('return_depreciation', {
          ...base,
          currentProcessHours: currentProcessDays * 24,
        })
      )
    }
    for (const candidate of [
      base,
      { ...base, currentProcessHours, currentProcessDays: 5 },
      ...[0, 1.5, 16].map((currentProcessDays) => ({ ...base, currentProcessDays })),
    ]) {
      expect(validateCalculatorInput('return_depreciation', candidate).valid).toBe(false)
    }
  })
  it('rejects unknown fields, types, fractions in counts and invalid bounds', () => {
    const base = calculatorDefaults.self_warehouse_vs_cloud
    for (const input of [
      { ...base, dailyOrders: '1000' },
      { ...base, dailyOrders: NaN },
      { ...base, staffCount: 1.5 },
      { ...base, peakRatio: 4 },
      { ...base, category: 'other' },
      { ...base, extra: 1 },
      { ...base, dailyOrders: 99 },
    ]) {
      expect(validateCalculatorInput('self_warehouse_vs_cloud', input).valid).toBe(false)
    }
    expect(validateCalculatorInput('unknown', base).valid).toBe(false)
    expect(
      validateCalculatorInput('return_depreciation', calculatorDefaults.return_depreciation).valid
    ).toBe(true)
    expect(() =>
      calculateCalculator('self_warehouse_vs_cloud', { ...base, dailyOrders: 99 })
    ).toThrow()
  })
})
