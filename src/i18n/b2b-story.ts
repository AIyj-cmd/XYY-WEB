export const B2B_STORY = {
  'zh-CN': {
    title: 'B2B门店仓配',
    statement: '按店分货、装箱与补货配送',
    summary:
      '为鞋服连锁、批发商和加盟体系处理门店订单，衔接款色码分拣、货架标签、随箱明细、配送交接及 ERP 对接。',
    film: '新亦源仓内拣货作业实拍',
    jump: '查看门店分货流程',
    allocation: '按门店分货与装箱',
    allocationPhoto: '仓内工作人员在包装台给服装系吊牌',
    allocationSteps: [
      [
        '核对分货清单',
        '先核对门店编号、款式、颜色、尺码和数量，再按门店需求确定整箱发货或拆零分拣。',
      ],
      ['核对外箱标识', '装箱后确认箱号和目的门店，并按约定标注商品汇总，方便门店按箱接收。'],
      [
        '随箱附分货明细',
        '明细可列出门店、SKU 和数量。货架标签、条码和吊牌按确认的模板在出库前处理。',
      ],
    ],
    accuracyScope: '这是出库发货准确率，运输与到店时间按线路和项目方案确认。',
    replenishmentTitle: '门店补货与配送安排',
    replenishmentPhoto: '仓内工作人员在输送线整理包裹',
    scenarios: [
      ['日常补货', '根据各店需求和收货时间安排补货，发货前确认分货清单和收货要求。'],
      ['换季集中铺货', '确认首批到店顺序，再结合货量、货品到仓和门店区域安排波次及人手。'],
      ['临时调货', '先确认缺货门店、可调库存和期望到店时间，再评估可用运输方式。'],
    ],
    transportTitle: '选运输方式，确认到店要求',
    transportScope:
      '发运前确认预约时间、到店交接和签收要求。到店时间以双方确认的线路和交付方案为准。',
    systemTitle: '统一库存与 ERP 对接',
    inventory: ['共享库存', '线上 B2C 发货', '线下 B2B 门店补货'],
    systemLink: '了解鞋服云仓服务',
    preparationTitle: ['门店补货', '需要哪些资料'],
    preparationItems: [
      ['门店档案', '门店编号、收货地址、联系人和可收货时间。'],
      ['分货清单', '按门店提供款色码、分货数量及整箱或拆零要求。'],
      ['标签与单据模板', '确认货架标签、箱标和随箱明细需要展示的字段。'],
      ['补货安排', '明确日常批次、换季首批顺序和临时调货的处理人。'],
    ],
    networkScope: '新亦源整体服务统计',
    feeScope: '仓储、分货、贴标和配送服务范围按项目确认。',
    handoffTitle: ['连锁、经销与加盟', '如何交接'],
    handoff: [
      ['直营连锁', '总部确认每店分货量及补货顺序，门店按箱号与随箱明细复核款色码和数量。'],
      ['批发与经销', '以经销商订单和约定的收货点为准，提前明确整箱或拆零要求与交货凭证。'],
      [
        '加盟门店',
        '各店确认标签模板、收货时间和签收人。货品或箱数有差异时，按约定流程反馈给品牌方。',
      ],
    ],
    faqTitle: '门店仓配常见问题',
    faqIntro: '查看多门店分货、换季铺货周期、标签定制和 ERP 对接。',
  },
  en: {
    title: 'B2B retail distribution',
    statement: 'Store allocation, packing and replenishment',
    summary:
      'For apparel and footwear chains, wholesalers and franchise networks. Pick by store and SKU, prepare labels and carton lists, and coordinate delivery and ERP integration.',
    film: 'Picking operations inside a XINYIYUAN warehouse',
    jump: 'See store allocation',
    allocation: 'Picking and packing by store',
    allocationPhoto: 'A warehouse worker attaches a tag to a garment at a packing station',
    allocationSteps: [
      [
        'Check the allocation list',
        'Check store number, style, colour, size and quantity. Confirm whether each store needs full cartons or split-case picking.',
      ],
      [
        'Check carton labels',
        'Confirm the carton number and destination store after packing. Include the agreed contents summary for receiving.',
      ],
      [
        'Include the carton contents list',
        'The enclosed list can include the store, SKUs and quantities. Prepare shelf labels, barcodes and tags to the agreed template before dispatch.',
      ],
    ],
    accuracyScope:
      'This figure measures dispatch accuracy. Transit and store arrival times are confirmed by route and project.',
    replenishmentTitle: 'Store replenishment and delivery',
    replenishmentPhoto: 'A warehouse worker sorts parcels on a conveyor',
    scenarios: [
      [
        'Routine replenishment',
        'Schedule replenishment around each store’s needs and receiving hours. Confirm its allocation list and receiving requirements before dispatch.',
      ],
      [
        'Seasonal roll-outs',
        'Agree which stores receive the first batch, then plan work waves and staffing around volumes, inbound dates and store locations.',
      ],
      [
        'Urgent stock transfers',
        'Confirm the stores with shortages, available stock and target arrival time before assessing transport options.',
      ],
    ],
    transportTitle: 'Choose transport and confirm receiving',
    transportScope:
      'Agree appointments, handover and receipt requirements before dispatch. Actual store arrival follows the agreed route and delivery plan.',
    systemTitle: 'Shared inventory and ERP integration',
    inventory: ['Shared inventory', 'Online B2C dispatch', 'B2B store replenishment'],
    systemLink: 'Explore apparel fulfilment services',
    preparationTitle: 'What to share before replenishment',
    preparationItems: [
      ['Store records', 'Store number, delivery address, contact and receiving hours.'],
      [
        'Allocation list',
        'Style, colour, size and quantity per store, with full-carton or split-case instructions.',
      ],
      [
        'Labels and paperwork',
        'Agree which fields appear on shelf labels, carton labels and enclosed lists.',
      ],
      [
        'Replenishment schedule',
        'Confirm routine batches, first deliveries for seasonal roll-outs and who handles urgent transfers.',
      ],
    ],
    networkScope: 'XINYIYUAN company-wide figures',
    feeScope: 'Warehousing, allocation, labelling and delivery are scoped for each project.',
    handoffTitle: 'Receiving for chains, distributors and franchises',
    handoff: [
      [
        'Company-operated stores',
        'Head office approves allocations and replenishment order. Stores check style, colour, size and quantity against carton references and enclosed lists.',
      ],
      [
        'Wholesale and distribution',
        'Follow the distributor’s order and agreed receiving point. Confirm full-carton or split-case requirements and the handover record in advance.',
      ],
      [
        'Franchise stores',
        'Agree each store’s label template, receiving hours and recipient. Report carton or stock discrepancies through the process agreed with the brand.',
      ],
    ],
    faqTitle: 'B2B retail distribution FAQs',
    faqIntro:
      'Review multi-store allocation, seasonal roll-outs, custom labels and ERP integration.',
  },
} as const
