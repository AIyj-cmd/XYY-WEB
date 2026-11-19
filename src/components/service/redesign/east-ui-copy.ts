import type { SiteLocale } from '@/i18n/routes'
import { EAST_WAREHOUSES } from '@/data/service/east-network'

export const EAST_UI_COPY = {
  'zh-CN': {
    collaborationItems: [
      ['核对各仓可用库存', '在同一库存视图中核对各仓余量，判断哪些仓需要补货。'],
      [
        '按约定规则选发货仓',
        '根据主要收货地区设定优先仓，再结合可用库存和双方确认的规则分配订单。',
      ],
      ['跟进补货与对账', '按各仓出库和库存变化安排补货，汇总各仓订单进行对账。'],
    ],
    ctaEyebrow: '咨询华东仓配',
    ctaLines: ['聊聊你的华东', '仓配需求'],
    ctaDesc: '告诉我们货品类型、订单去向和补货节奏，一起安排合适的仓库与服务。',
    contact: '咨询华东仓配',
    prep: [
      ['货品类型', '商品品类与规格特点'],
      ['订单去向', '主要收货地区与渠道'],
      ['补货节奏', '门店补货与订单安排'],
    ],
    cases: '查看合作案例',
    services: '查看全部仓配服务',
    heroFallback: '华东鞋服云仓',
    warehouseLink: '查看仓库分布',
    warehouseFallbackHeading: '华东仓库分布',
    warehouseFallbackDesc:
      '上海、昆山、合肥多仓布局，服务鞋服品牌的服装仓储、电商发货、门店补货与退货质检需求。',
    unavailable: '服务内容暂不可用',
    warehouses: EAST_WAREHOUSES,
  },
  en: {
    collaborationItems: [
      [
        'Check available stock by site',
        'Use the shared inventory view to check stock by warehouse and see where replenishment is needed.',
      ],
      [
        'Route orders by agreed rules',
        'Set preferred warehouses for delivery regions, then allocate orders based on available stock and agreed rules.',
      ],
      [
        'Replenish and reconcile',
        'Plan replenishment around dispatch and stock changes, and reconcile orders across warehouses.',
      ],
    ],
    ctaEyebrow: 'Discuss East China fulfilment',
    ctaLines: ['Plan your East China', 'fulfilment requirements'],
    ctaDesc:
      'Share your item types, order destinations and replenishment rhythm so we can discuss suitable warehouses and services.',
    contact: 'Discuss East China fulfilment',
    prep: [
      ['Item types', 'Product categories and specification characteristics'],
      ['Order destinations', 'Primary delivery regions and channels'],
      ['Replenishment rhythm', 'Store replenishment and order arrangements'],
    ],
    cases: 'View cases',
    services: 'Explore services',
    heroFallback: 'East China apparel fulfilment',
    warehouseLink: 'View warehouse locations',
    warehouseFallbackHeading: 'East China warehouse locations',
    warehouseFallbackDesc:
      'Warehouses in Shanghai, Kunshan and Hefei are arranged around your inventory layout and order needs. Every warehouse has inspection capability.',
    unavailable: 'Service content is currently unavailable.',
    warehouses: [
      {
        city: 'Shanghai',
        name: 'Qingpu warehouse',
        address: 'B-3-3, 3939 Waiqingsong Highway, Baihe Town, Qingpu District, Shanghai',
      },
      {
        city: 'Kunshan',
        name: 'Huaqiao warehouse',
        address: 'A8-2F, 936 Jimingtang South Road, Kunshan, Suzhou, Jiangsu',
      },
      {
        city: 'Hefei',
        name: 'Lianya warehouse (Hefei)',
        address: '2886 Zipeng Road, Shushan District, Hefei, Anhui',
      },
    ],
  },
} as const

export function eastUi(locale: SiteLocale = 'zh-CN') {
  return EAST_UI_COPY[locale]
}
