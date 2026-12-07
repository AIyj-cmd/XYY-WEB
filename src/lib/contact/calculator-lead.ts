import {
  calculateCalculator,
  validateCalculatorInput,
  type CalculatorTool,
} from '@/lib/calculator/model'
import { isValidContactPhone, type ContactLead } from './validation'
import { calculatorLeadTags, isValidCalculatorContact } from '@/lib/calculator/lead-options'
import { formatMoneyRange } from '@/lib/calculator/display'

const record = (value: unknown): value is Record<string, unknown> =>
  Boolean(value && typeof value === 'object' && !Array.isArray(value))
const text = (value: unknown, max: number) =>
  typeof value === 'string' && value.length <= max && !/[\r\n\u2028\u2029]/u.test(value)
    ? value.trim()
    : ''

export function validateCalculatorLead(body: Record<string, unknown>) {
  if (typeof body.website === 'string' && body.website.trim()) return { honeypot: true as const }
  if (body.privacyConsent !== 'on' && body.privacyConsent !== 'true')
    return { error: '请先同意个人信息使用说明' }
  if (
    !record(body.contact) ||
    Object.keys(body.contact).some(
      (key) => !['name', 'phoneOrWechat', 'company', 'extraTags'].includes(key)
    )
  )
    return { error: '联系人信息不正确' }
  const name = text(body.contact.name, 80)
  const handle = text(body.contact.phoneOrWechat, 40)
  const company = text(body.contact.company, 120)
  const selected = body.contact.extraTags
  if (!name || !handle || (body.contact.company && !company))
    return { error: '请填写有效的联系人信息' }
  const isPhone = isValidContactPhone(handle)
  if (!isValidCalculatorContact(handle)) return { error: '请填写有效的手机号或微信号' }
  if (
    !Array.isArray(selected) ||
    selected.length > calculatorLeadTags.length ||
    selected.some((tag) => typeof tag !== 'string' || !calculatorLeadTags.includes(tag)) ||
    new Set(selected).size !== selected.length
  )
    return { error: '额外需求不正确' }
  const input = validateCalculatorInput(body.toolType, body.calculatorInputs)
  if (!input.valid || !record(body.estimatedOutputs)) return { error: '测算数据不正确' }
  const toolType = body.toolType as CalculatorTool
  const outputs = calculateCalculator(toolType, input.value)
  const outputKeys = Object.keys(outputs)
  const addedKeys =
    toolType === 'self_warehouse_vs_cloud'
      ? ['selfDispatchCost']
      : ['currentMonthlyDepreciation', 'cloudMonthlyDepreciation']
  const suppliedKeys = Object.keys(body.estimatedOutputs)
  const legacy =
    suppliedKeys.length === outputKeys.length - addedKeys.length &&
    addedKeys.every((key) => !suppliedKeys.includes(key))
  const expectedKeys = legacy ? outputKeys.filter((key) => !addedKeys.includes(key)) : outputKeys
  if (
    suppliedKeys.length !== expectedKeys.length ||
    expectedKeys.some((key) => {
      const value = (body.estimatedOutputs as Record<string, unknown>)[key]
      return (
        !record(value) ||
        Object.keys(value).length !== 2 ||
        typeof value.min !== 'number' ||
        !Number.isFinite(value.min) ||
        typeof value.max !== 'number' ||
        !Number.isFinite(value.max) ||
        value.min > value.max
      )
    })
  )
    return { error: '测算结果不正确' }
  const summary =
    'annualSavings' in outputs
      ? `年度潜在可优化空间 ${formatMoneyRange(outputs.annualSavings)}`
      : `新亦源云仓示例每月可少损失的货值 ${formatMoneyRange(outputs.monthlyDepreciation)}`
  const message = `联系方式: ${handle}\n${summary}\n额外需求: ${selected.join('、') || '无'}\n来源: website_calculator\n工具: ${toolType}\n输入: ${JSON.stringify(input.value)}\n测算结果(服务端重算): ${JSON.stringify(outputs)}`
  if (message.length > 1100) return { error: '测算数据过长' }
  const lead: ContactLead = {
    name,
    phone: isPhone ? handle : '',
    company: company || null,
    email: null,
    service: toolType === 'self_warehouse_vs_cloud' ? '自建仓成本诊断核价' : '退货上架损耗核价',
    countryOrRegion: '',
    message,
  }
  return { lead }
}
