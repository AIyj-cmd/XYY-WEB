import type { SiteLocale } from './routes'

const copy = {
  'zh-CN': {
    title: '鞋服仓配损耗测算',
    intro: '从自己的业务数据出发，了解仓储成本与退货周转的优化空间。无需留资，即可查看参考结果。',
    tool: '选择测算工具',
    warehouseTool: '自建仓成本诊断',
    returnTool: '退货上架损耗评估',
    step: '业务参数',
    warehouseTitle: '了解您的仓库',
    warehouseHint:
      '示例仓库为大促提前租下较大场地。填入您的实际面积、人员和单量，可重新比较两种模式。',
    category: '主营品类',
    categoryHint:
      '品类旁的倍数是作业难度的示例假设，以女装为基准，仅用于估算自建仓大促期间的临时作业费用。',
    peak: '大促 / 旺季峰值倍数',
    peakHint: '选择 5 倍以上时，模型按 5 倍计算。',
    returnTitle: '了解您的退货周转',
    returnHint: '请填写您自己的仓库或服务商从签收到重新上架的实测耗时。默认值仅为示例。',
    noscript: '当前显示默认参数的示例结果；启用 JavaScript 后可切换工具并实时测算。',
    range: '范围',
    slider: '滑块',
    fields: {
      dailyOrders: ['日均发货单量', '单 / 天'],
      warehouseArea: ['当前或计划仓库面积', '㎡'],
      staffCount: ['仓库固定员工数', '人'],
      monthlyOrders: ['月均发货单量', '单 / 月'],
      aov: ['平均客单价', '元'],
      returnRate: ['综合退货率', '%'],
      currentProcessHours: ['签收到重新上架耗时', '小时'],
    },
    categories: {
      womenswear: '女装',
      menswear: '男装',
      footwear: '鞋履',
      underwear: '内衣',
      children: '童装',
      streetwear: '潮牌',
    },
  },
  en: {
    title: 'Warehouse loss calculator',
    intro:
      'Use your own business data to explore opportunities to optimise warehouse costs and returns processing. View an indicative result without submitting your details.',
    tool: 'Choose a calculator',
    warehouseTool: 'In-house warehouse costs',
    returnTool: 'Returns depreciation',
    step: 'Business details',
    warehouseTitle: 'About your warehouse',
    warehouseHint:
      'This example warehouse rents extra space ahead of peak season. Enter your own floor area, staffing and order volume to compare costs.',
    category: 'Main product category',
    categoryHint:
      'The multiplier beside each category is an illustrative handling assumption. It adjusts temporary peak-season labour costs for an in-house warehouse, using womenswear as the baseline.',
    peak: 'Peak season order multiple',
    peakHint: 'For 5× or more, the model uses 5×.',
    returnTitle: 'About your returns process',
    returnHint:
      'Enter the measured receipt-to-restocking time for your own warehouse or provider. The default is illustrative only.',
    noscript:
      'The example result uses default inputs. Enable JavaScript to switch calculators and calculate results instantly.',
    range: 'Range',
    slider: 'slider',
    fields: {
      dailyOrders: ['Average daily orders shipped', 'orders / day'],
      warehouseArea: ['Current or planned warehouse area', 'm²'],
      staffCount: ['Permanent warehouse staff', 'people'],
      monthlyOrders: ['Average monthly orders shipped', 'orders / month'],
      aov: ['Average order value', 'CNY'],
      returnRate: ['Overall return rate', '%'],
      currentProcessHours: ['Time from receipt to restocking', 'hours'],
    },
    categories: {
      womenswear: 'Womenswear',
      menswear: 'Menswear',
      footwear: 'Footwear',
      underwear: 'Underwear',
      children: 'Childrenswear',
      streetwear: 'Streetwear',
    },
  },
} as const

export const calculatorInputs = (locale: SiteLocale = 'zh-CN') => copy[locale]
