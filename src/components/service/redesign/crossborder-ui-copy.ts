import type { SiteLocale } from '@/i18n/routes'

const zh = {
  eyebrow: '沟通方案',
  lines: ['梳理你的跨境', '仓内方案'],
  description: '可先准备目标平台、商品规范、标签与包装模板、预计处理量和物流交接要求。',
  action: '梳理跨境仓内方案',
  preparationItems: [
    { label: '目标平台', detail: '主要销售平台与发货方向' },
    { label: '商品规范', detail: '商品资料与处理要求' },
    { label: '标签与包装模板', detail: '标签内容与包装样式' },
    { label: '预计处理量', detail: '日常与活动处理预估' },
    { label: '物流交接要求', detail: '物流交接方式与时间' },
  ],
}
const en = {
  eyebrow: 'Discuss a plan',
  lines: ['Plan your China-based', 'fulfillment operations'],
  description:
    'Share your target platform, apparel category, estimated monthly orders and destination market to request a tailored China origin fulfillment quote.',
  action: 'Plan China-based fulfillment',
  preparationItems: [
    { label: 'Target platform', detail: 'Shopify, TikTok Shop, Amazon FBA, WooCommerce or others' },
    { label: 'Product specifications', detail: 'Category, SKU mix and QC or relabeling scope' },
    {
      label: 'Label and packaging templates',
      detail: 'Care labels, FNSKU/EAN barcodes and polybags',
    },
    { label: 'Estimated monthly orders', detail: 'Baseline and peak-season order volume' },
    { label: 'Carrier handover plan', detail: 'Dedicated DDP direct lines or express carriers' },
  ],
}
export const crossborderUi = (locale: SiteLocale) => (locale === 'en' ? en : zh)
