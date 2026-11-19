export const EAST_STORY = {
  'zh-CN': {
    locations: '上海青浦、昆山花桥、合肥联亚',
    summary: '为鞋服品牌提供服装仓储、电商发货、门店补货和退货质检，支持华东与华南多仓库存协同。',
    film: '新亦源仓内拣货通道实拍',
    directory: '上海、昆山、合肥仓点',
    directoryNav: '按城市查看华东仓点',
    directoryPhoto: '仓库楼外与出入口实拍',
    warehouseNote: '到仓前请确认启用仓点、可用空间和作业范围。',
    business: ['电商发货、', '门店补货', '与退货质检'],
    businessPhotos: [
      '仓内人员整理待发货的纸箱',
      '仓内人员推着周转箱沿货架拣货',
      '质检员在工位检查服装',
    ],
    returnsLink: '查看退货质检流程',
    inventory: ['华东与华南', '库存协同'],
    inventoryLink: '查看华南鞋服云仓',
    details: '发货时效与费用',
    timing: '揽收和送达时间',
    transit:
      '华东主要城市可参考次日达。实际到达时间由启用仓点、收货地址、承运商和配送线路决定，按双方确认的方案执行。',
    charges: '仓储、作业与系统费用',
    quotation: '仓储和作业按货品、库存、订单及服务范围报价。接口实施、定制和增值服务费用分别确认。',
    guide: '华东仓配怎么规划',
    steps: [
      [
        '先核对货源和订单流向',
        '梳理供应商或现有库存的位置、主要收货城市、门店补货频率，再评估单仓能否覆盖日常需求，以及是否需要分仓备货。',
      ],
      [
        '提前安排大促备货和发货',
        '提前提供备货批次、预计订单峰值和重点渠道，核对可用仓容、人员和承运线路。多仓项目还需确认库存分配和补货规则。',
      ],
      [
        '确认退件回仓和后续去向',
        '提前确认退件回到哪个仓、质检结果如何反馈，并约定哪些商品可以再次上架、哪些需要另行修复。',
      ],
    ],
    faqHeading: '华东仓配常见问题',
    faqDescription: '查看适用品牌、长三角配送、大促安排和费用说明。',
  },
  en: {
    locations: 'Shanghai Qingpu, Kunshan Huaqiao and Hefei Lianya',
    summary:
      'Apparel warehousing, e-commerce dispatch, store replenishment and returns inspection, with shared inventory visibility across East and South China.',
    film: 'A picking aisle inside a XINYIYUAN warehouse',
    directory: 'Warehouse locations in East China',
    directoryNav: 'Browse East China warehouses by city',
    directoryPhoto: 'Warehouse exterior and entrance',
    warehouseNote:
      'Confirm the warehouse in use, available capacity and service scope before arranging inbound stock.',
    business: 'Online orders, store replenishment and returns',
    businessPhotos: [
      'A warehouse worker prepares cartons for dispatch',
      'A warehouse worker picks stock using a tote',
      'An inspector checks a garment at a workbench',
    ],
    returnsLink: 'Explore returns inspection',
    inventory: 'Inventory across East and South China',
    inventoryLink: 'Explore South China fulfilment',
    details: 'Dispatch timing and charges',
    timing: 'Carrier collection and delivery',
    transit:
      'Next-day delivery may be available on some routes to major East China cities. Actual arrival depends on the warehouse in use, destination, carrier and route, as set out in the agreed plan.',
    charges: 'Storage, handling and system charges',
    quotation:
      'Storage and handling are quoted against the goods, inventory, orders and services required. Interface implementation, customisation and value-added services are agreed separately.',
    guide: 'Planning East China fulfilment',
    steps: [
      [
        'Review suppliers and order destinations',
        'List supplier or stock locations, main delivery cities and store replenishment frequency. Check whether one warehouse can meet everyday demand or whether stock should be split across sites.',
      ],
      [
        'Plan stock and dispatch for promotions',
        'Share inbound batches, expected order peaks and priority channels in advance so the team can check space, staffing and carrier routes. For multiple sites, agree how to allocate and replenish stock.',
      ],
      [
        'Agree how returns will be handled',
        'Confirm where returns go and how inspection results will be shared. Agree which items can go back into stock and how items needing repair will be handled.',
      ],
    ],
    faqHeading: 'East China fulfilment FAQs',
    faqDescription: 'Review brand fit, Yangtze River Delta delivery, peak periods and charges.',
  },
} as const
