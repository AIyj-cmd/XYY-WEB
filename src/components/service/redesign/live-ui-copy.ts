import type { SiteLocale } from '@/i18n/routes'

export const LIVE_UI_COPY = {
  'zh-CN': {
    contact: '咨询直播仓配',
    ctaEyebrow: '提前准备',
    ctaLines: ['下一场直播，', '提前把仓配安排好'],
    ctaDesc: '告诉我们开播时间、预计订单、商品种类和平台，一起安排备货与发货。',
    prep: [
      ['开播时间', '场次日期与备货节奏'],
      ['预计订单', '日常订单与活动预估'],
      ['商品种类与平台', '商品种类与销售平台'],
    ],
    cases: '查看合作案例',
    services: '查看全部仓配服务',
    unavailable: '服务内容暂不可用',
  },
  en: {
    contact: 'Discuss livestream fulfilment',
    ctaEyebrow: 'Prepare in advance',
    ctaLines: ['Plan fulfilment for your next', 'livestream before it starts'],
    ctaDesc:
      'Share the livestream schedule, projected order volume, product types and platforms so we can arrange stock preparation and dispatch.',
    prep: [
      ['Livestream schedule', 'Session date and stock-preparation rhythm'],
      ['Projected orders', 'Routine orders and campaign forecast'],
      ['Product types and platforms', 'Product types and sales platforms'],
    ],
    cases: 'View cases',
    services: 'Explore services',
    unavailable: 'Service content is currently unavailable.',
  },
} as const

export function liveUi(locale: SiteLocale = 'zh-CN') {
  return LIVE_UI_COPY[locale]
}
