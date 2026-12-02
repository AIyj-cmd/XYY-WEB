import { describe, expect, it } from 'vitest'
import {
  calculateCalculator,
  calculatorDefaults,
  validateCalculatorInput,
} from '../../src/lib/calculator/model'

describe('calculator model', () => {
  it('keeps embedded hidden costs out of the total and compares ranges conservatively', () => {
    const result = calculateCalculator(
      'self_warehouse_vs_cloud',
      calculatorDefaults.self_warehouse_vs_cloud
    )
    expect(result.selfWarehouseAnnualCost.min).toBeCloseTo(
      result.rent.min + result.labor.min + result.peakCost.min + result.errorCost.min
    )
    expect(result.idleCost.max).toBeLessThanOrEqual(result.rent.max)
    expect(result.staffRedundancyCost.max).toBeLessThanOrEqual(result.labor.max)
    expect(result.annualSavings).toEqual({
      min: Math.max(0, result.selfWarehouseAnnualCost.min - result.cloudAnnualCost.max),
      max: Math.max(0, result.selfWarehouseAnnualCost.max - result.cloudAnnualCost.min),
    })
  })
  it('handles tier boundaries and a scenario without savings', () => {
    const defaults = calculatorDefaults.self_warehouse_vs_cloud
    const at = calculateCalculator('self_warehouse_vs_cloud', { ...defaults, dailyOrders: 500 })
    const after = calculateCalculator('self_warehouse_vs_cloud', { ...defaults, dailyOrders: 501 })
    expect(at.cloudAnnualCost.min).toBe(500 * 365 * 5.2)
    expect(after.cloudAnnualCost.min).toBe(501 * 365 * 4.2)
    const noSavings = calculateCalculator('self_warehouse_vs_cloud', {
      ...defaults,
      dailyOrders: 50000,
      warehouseArea: 200,
      staffCount: 1,
    })
    expect(noSavings.annualSavings).toEqual({ min: 0, max: 0 })
  })
  it('estimates return depreciation relative to a one-day scenario', () => {
    const result = calculateCalculator(
      'return_depreciation',
      calculatorDefaults.return_depreciation
    )
    expect(result.monthlyReturnedValue).toEqual({ min: 3510000, max: 3510000 })
    expect(result.monthlyDepreciation.min).toBeCloseTo(84240)
    expect(result.monthlyDepreciation.max).toBeCloseTo(140400)
    expect(result.annualDepreciation.min).toBeCloseTo(result.monthlyDepreciation.min * 12)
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
