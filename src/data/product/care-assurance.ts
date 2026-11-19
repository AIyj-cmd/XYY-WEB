import { getClaimText } from '@/lib/claims'

export type AssuranceCopy = {
  heading: readonly [string, string]
  photoAlt: string
  photoCaption: string
  checkpoints: readonly { title: string; note: string }[]
  inventory: { label: string; value: string; note: string }
  pickup: { label: string; note: string }
}

export const CHINESE_ASSURANCE_COPY: AssuranceCopy = {
  heading: ['从入仓到交付，', '每一步都有记录'],
  photoAlt: '质检员在仓内工位核对服装标签',
  photoCaption: '新亦源仓内质检工位',
  checkpoints: [
    {
      title: '入库核对',
      note: '对照到货清单，核对款色码、数量和货品状态，登记入库结果。',
    },
    {
      title: '出库复核',
      note: '按订单复核货品、数量和收货信息，留存出库与发运记录。',
    },
    {
      title: '异常跟进',
      note: '记录货品或订单差异，按项目约定反馈处理进度和结果。',
    },
  ],
  inventory: {
    label: '库存准确率',
    value: getClaimText('inventoryAccuracy', 'product'),
    note: '持续核对仓内库存数量、货位和状态。',
  },
  pickup: {
    label: '日常订单揽收',
    note: `符合揽收条件的正向订单，${getClaimText('shippingSla', 'product')}。`,
  },
}
