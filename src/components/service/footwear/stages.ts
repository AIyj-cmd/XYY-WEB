import { CLAIM_TEXT } from '@/lib/claims'

type FulfillmentIconName = 'receive' | 'inspect' | 'rfid' | 'order' | 'pick' | 'pack' | 'dispatch'
export type FulfillmentStage = {
  id: string
  label: string
  title: string
  outcome: string
  steps: readonly (readonly [FulfillmentIconName, string, string])[]
}

export const chineseStages = [
  {
    id: 'inbound',
    label: '入仓建档',
    title: '收货、质检与RFID上架',
    outcome: '完成商品建档与定位存储。',
    steps: [
      ['receive', '收货入库', '验收商品，核对数量、SKU与规格。'],
      ['inspect', '入库质检', '按项目约定进行新货抽检或全检，问题及时反馈。'],
      ['rfid', 'RFID上架', '绑码建档，智能定位存储。'],
    ],
  },
  {
    id: 'orders',
    label: '订单作业',
    title: '订单下发、拣货与复核',
    outcome: '完成订单同步、拆分与复核。',
    steps: [
      ['order', '订单下发', '多平台实时同步，波次智能拆分。'],
      ['pick', '拣货复核', '电子标签引导，RFID防错复核。'],
    ],
  },
  {
    id: 'outbound',
    label: '复核出库',
    title: '质检打包，发货出库',
    outcome: '完成打包与发货出库。',
    steps: [
      ['pack', '质检打包', '称重验货，按标准包材打包。'],
      ['dispatch', '发货出库', `${CLAIM_TEXT.shippingSla}。`],
    ],
  },
] as const satisfies readonly FulfillmentStage[]
