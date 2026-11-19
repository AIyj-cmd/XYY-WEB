export const LIVE_STORY = {
  'zh-CN': {
    title: '直播电商仓配',
    statement: '从开播备货到播后退货',
    summary:
      '面向鞋服品牌自播、达人带货和代播团队，按场次安排备货与批量发货，衔接多平台库存和退货质检。',
    film: '新亦源直播订单仓内作业实拍',
    jump: '查看直播仓配流程',
    stages: '开播备货、拣货与发货',
    stageLabel: '直播仓配作业阶段',
    steps: [
      [
        '开播前',
        '按场次备货与排班',
        '根据直播排期和预计订单，核对款色码库存，提前安排仓容、包材和作业人员。',
        '仓内分区存放的鞋服货品',
      ],
      [
        '集中出单',
        '按波次拣货与复核',
        '订单校验通过后，按批次组织拣货、复核和打包，作业量按场次方案确认。',
        '仓内人员在货架间拣货',
      ],
      [
        '发货跟进',
        '打包出库、揽收与回传',
        '按约定完成出库交接，回传物流状态，并跟进订单或库存异常。',
        '仓内人员在打包工位处理订单',
      ],
    ],
    peakScope: '实际单仓单日运营峰值，单场可承接量按场次评估。',
    syncTitle: '多平台订单与库存同步',
    syncLead:
      '如果在抖音等平台直播，先确认账号授权和可同步的数据。直播期间重点核对平台库存、可售量和取消回补。',
    syncInput: ['接入平台订单', '按项目确定订单、库存、发货和退货数据的对接范围。'],
    syncCheck: '校验可售库存',
    syncOutput: ['回传发货状态', '出库后按约定回传物流状态，异常订单根据平台规则和项目方案处理。'],
    stockScope: '此数据衡量仓内库存准确率。接口同步时效按项目联调确认。',
    returnsTitle: '播后退货质检与上架',
    returnsPhoto: '质检员在工位核验退回的服装',
    returnsSteps: [
      ['可继续销售', '复核通过后重新上架，更新可售库存。'],
      ['需要整理或修复', '按质检结果安排处理，修复后再复核。'],
      ['存在异常', '记录缺件、污损等问题，按双方确认的规则处理。'],
    ],
    returnsLink: '查看退货质检流程',
    careLink: '了解后整修复',
    mcnTitle: 'MCN 与代播的多品牌共仓',
    mcnItems: [
      ['分区存储', '货品按品牌分区，入库时核对品牌与款色码。'],
      ['账号权限', '按品牌配置库存和订单查看权限。'],
      ['出库对账', '各品牌使用独立出库单与报表。'],
      ['合作结算', '可约定由机构统一结算，或由各品牌分别结算。'],
    ],
    prepTitle: '直播前要确认什么',
    prepItems: [
      [
        '场次、货品与备货量',
        '提供排期、款色码清单、预计订单量和包材要求。预售商品说明预计到仓时间，变动时及时同步。',
      ],
      [
        '平台规则与异常分工',
        '确认平台授权、活动库存占用和取消回补规则，约定超卖、缺货或到仓延迟时由谁跟进。',
      ],
      [
        '退件和样品怎么交接',
        '提前约定回仓仓点、退货质检规则及样品是否需要寄回，并明确库存何时更新。',
      ],
    ],
    casesTitle: '达人寄样合作案例',
    casesLead: '寄样可单独记录款色码、收件信息和样品去向，寄回安排由双方事先确认。',
    cases: [
      ['幸棉', '合作项目包含多渠道订单、退货质检与达播寄样。'],
      ['ROMI STUDIO', '女装直播合作包含订单出库、快速补货与达播寄样。'],
    ],
    faqTitle: '直播仓配常见问题',
    faqIntro: '查看平台接入、大场备货、超卖处理与多品牌共仓的安排。',
  },
  en: {
    title: 'Livestream fulfilment',
    statement: 'From pre-show stock to post-show returns',
    summary:
      'For apparel brands, creators and livestream agencies. Plan stock and batch dispatch by session, coordinate inventory across platforms, and inspect returns.',
    film: 'Livestream fulfilment operations inside a XINYIYUAN warehouse',
    jump: 'See the warehouse workflow',
    stages: 'Stock preparation and order dispatch',
    stageLabel: 'Livestream fulfilment stages',
    steps: [
      [
        'Before the show',
        'Plan stock and staffing',
        'Use the livestream schedule and expected volume to check style, colour and size stock, then plan space, packing materials and staff.',
        'Apparel stored in warehouse bays',
      ],
      [
        'Order surge',
        'Pick and check in batches',
        'After order validation, organise picking, verification and packing in batches. Capacity is confirmed in the session plan.',
        'A worker picks orders from warehouse shelves',
      ],
      [
        'Dispatch',
        'Pack, hand over and report',
        'Complete the agreed handover, share shipping updates and follow up on order or stock exceptions.',
        'A worker packs orders at a warehouse station',
      ],
    ],
    peakScope:
      'Reported daily peak at one warehouse. Capacity for an individual session is assessed separately.',
    syncTitle: 'Orders and inventory across platforms',
    syncLead:
      'If you sell on Douyin or similar platforms, confirm account permissions and available data. During the show, check platform stock, sellable quantities and stock restored from cancelled orders.',
    syncInput: [
      'Import platform orders',
      'Agree which order, stock, dispatch and returns data the project will connect.',
    ],
    syncCheck: 'Check sellable stock',
    syncOutput: [
      'Share shipping updates',
      'Report dispatch status as agreed and handle exceptions under platform rules and the project plan.',
    ],
    stockScope:
      'This figure measures warehouse inventory accuracy. Interface timing is confirmed through project testing.',
    returnsTitle: 'Post-show returns and re-listing',
    returnsPhoto: 'An inspector checks a returned garment at a workbench',
    returnsSteps: [
      ['Ready to resell', 'Return items to saleable stock after they pass inspection.'],
      [
        'Needs finishing or repair',
        'Arrange care based on inspection results and check repaired items again.',
      ],
      [
        'Exception items',
        'Record missing pieces, stains or other issues and follow the agreed handling rules.',
      ],
    ],
    returnsLink: 'Explore returns inspection',
    careLink: 'Explore garment care',
    mcnTitle: 'Shared warehousing for livestream agencies',
    mcnItems: [
      ['Storage by brand', 'Separate stock by brand and check style, colour and size on receipt.'],
      ['Account permissions', 'Set access to inventory and order information by brand.'],
      ['Dispatch and reconciliation', 'Keep dispatch notes and reports separate for each brand.'],
      [
        'Settlement',
        'Agree whether the agency settles centrally or each brand settles separately.',
      ],
    ],
    prepTitle: 'What to confirm before going live',
    prepItems: [
      [
        'Schedule, products and stock volume',
        'Share the session calendar, SKU list, forecast and packing requirements. Include expected arrival dates for pre-orders and flag changes.',
      ],
      [
        'Platform rules and exceptions',
        'Confirm permissions, campaign stock reservations and cancellation rules. Agree who handles overselling, shortages and delayed inbound stock.',
      ],
      [
        'Returns and sample handover',
        'Agree where returns go, how they will be inspected, whether samples should be sent back and when stock records are updated.',
      ],
    ],
    casesTitle: 'Creator sample dispatch in practice',
    casesLead:
      'Track sample SKUs, recipients and item status separately. Agree return arrangements in advance.',
    cases: [
      [
        'Xingmian',
        'The project included multi-channel orders, returns inspection and sample dispatch for creators.',
      ],
      [
        'ROMI STUDIO',
        'The womenswear project included order dispatch, rapid replenishment and sample dispatch for creators.',
      ],
    ],
    faqTitle: 'Livestream fulfilment FAQs',
    faqIntro:
      'Review platform integration, high-volume sessions, overselling and multi-brand warehousing.',
  },
} as const
