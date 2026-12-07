import {
  formatHours,
  formatMoneyRange,
  formatTurnaroundComparison,
} from '../lib/calculator/display'
import {
  calculateCalculator,
  returnRestockingHours,
  validateCalculatorInput,
  type CalculatorTool,
  type ReturnInput,
  type WarehouseInput,
} from '../lib/calculator/model'

const root = document.querySelector<HTMLElement>('[data-calculator]')
if (root) {
  const container = root
  const locale = container.dataset.locale === 'en' ? 'en' : 'zh-CN'
  const money = (range: Parameters<typeof formatMoneyRange>[0]) => formatMoneyRange(range, locale)
  const button = container.querySelector<HTMLButtonElement>('[data-open-calculator-lead]')!
  const error = container.querySelector<HTMLElement>('[data-calculator-error]')!
  let tool: CalculatorTool = 'self_warehouse_vs_cloud'
  let snapshot: {
    toolType: CalculatorTool
    calculatorInputs: WarehouseInput | ReturnInput
    estimatedOutputs: unknown
  } | null = null
  const field = (name: string) =>
    container.querySelector<HTMLInputElement>(`input[name="${name}"]`)!
  const number = (name: string) => (field(name).value === '' ? NaN : field(name).valueAsNumber)
  const chosen = (name: string) =>
    container.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)!.value
  const output = (name: string, value: string) => {
    const node = container.querySelector<HTMLElement>(`[data-output="${name}"]`)
    if (node) node.textContent = value
  }
  const bar = (name: string, value: number, max: number) => {
    const node = container.querySelector<HTMLElement>(`[data-bar="${name}"]`)
    if (node) node.style.transform = `scaleX(${Math.max(0, Math.min(1, max ? value / max : 0))})`
  }
  const update = () => {
    const input =
      tool === 'self_warehouse_vs_cloud'
        ? {
            category: chosen('category'),
            dailyOrders: number('dailyOrders'),
            warehouseArea: number('warehouseArea'),
            staffCount: number('staffCount'),
            peakRatio: Number(chosen('peakRatio')),
          }
        : {
            monthlyOrders: number('monthlyOrders'),
            aov: number('aov'),
            returnRate: number('returnRate'),
            currentProcessHours: number('currentProcessHours'),
          }
    const validation = validateCalculatorInput(tool, input)
    const currentPanel = container.querySelector<HTMLElement>(`[data-input-panel="${tool}"]`)!
    currentPanel.querySelectorAll<HTMLInputElement>('input[type="number"]').forEach((element) => {
      const invalid =
        !element.validity.valid || (!validation.valid && validation.errors.includes(element.name))
      element.setAttribute('aria-invalid', String(invalid))
    })
    if (!validation.valid) {
      snapshot = null
      button.disabled = true
      error.textContent =
        locale === 'en'
          ? 'Check your inputs and their permitted ranges to view the results.'
          : '请检查输入内容和范围后查看结果。'
      error.hidden = false
      container.querySelector<HTMLElement>(`[data-results="${tool}"]`)!.hidden = true
      return
    }
    error.hidden = true
    error.textContent = ''
    button.disabled = false
    container.querySelector<HTMLElement>(`[data-results="${tool}"]`)!.hidden = false
    if (tool === 'self_warehouse_vs_cloud') {
      const inputs = validation.value as WarehouseInput
      const result = calculateCalculator(tool, inputs)
      output('annualSavings', money(result.annualSavings))
      ;(
        ['selfDispatchCost', 'idleCost', 'staffRedundancyCost', 'peakCost', 'errorCost'] as const
      ).forEach((key) => output(key, money(result[key])))
      output('selfWarehouseAnnualCost', money(result.selfWarehouseAnnualCost))
      output('cloudAnnualCost', money(result.cloudAnnualCost))
      const max = Math.max(result.selfWarehouseAnnualCost.max, result.cloudAnnualCost.max)
      bar('selfWarehouseAnnualCost', result.selfWarehouseAnnualCost.max, max)
      bar('cloudAnnualCost', result.cloudAnnualCost.max, max)
      snapshot = { toolType: tool, calculatorInputs: inputs, estimatedOutputs: result }
    } else {
      const inputs = validation.value as ReturnInput
      const result = calculateCalculator(tool, inputs)
      const reference = returnRestockingHours
      output('annualDepreciation', money(result.annualDepreciation))
      output('monthlyDepreciation', money(result.monthlyDepreciation))
      output('currentMonthlyDepreciation', money(result.currentMonthlyDepreciation))
      output('cloudMonthlyDepreciation', money(result.cloudMonthlyDepreciation))
      output('currentProcessHours', formatHours(inputs.currentProcessHours, locale))
      output('referenceHours', formatHours(reference, locale))
      output(
        'turnaroundComparison',
        formatTurnaroundComparison(inputs.currentProcessHours, reference, locale)
      )
      const max = Math.max(inputs.currentProcessHours, reference)
      bar('currentProcessHours', inputs.currentProcessHours, max)
      bar('referenceHours', reference, max)
      snapshot = { toolType: tool, calculatorInputs: inputs, estimatedOutputs: result }
    }
  }
  const selectTool = () => {
    tool = chosen('calculatorTool') as CalculatorTool
    container.querySelectorAll<HTMLElement>('[data-input-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.inputPanel !== tool
    })
    container.querySelectorAll<HTMLElement>('[data-results]').forEach((panel) => {
      panel.hidden = panel.dataset.results !== tool
    })
  }
  container.addEventListener('input', (event) => {
    const target = event.target
    if (!(target instanceof HTMLInputElement)) return
    if (target.name === 'calculatorTool') {
      selectTool()
    } else if (target.dataset.range) {
      field(target.dataset.range).value = target.value
    } else if (target.type === 'number' && target.validity.valid && target.value !== '') {
      const slider = container.querySelector<HTMLInputElement>(`[data-range="${target.name}"]`)
      if (slider) slider.value = target.value
    }
    update()
  })
  button.addEventListener('click', () => {
    if (snapshot) document.dispatchEvent(new CustomEvent('calculator:lead', { detail: snapshot }))
  })
  selectTool()
  container.dataset.ready = ''
  update()
}
