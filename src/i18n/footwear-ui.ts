export const FOOTWEAR_ENGLISH_FEATURE_TITLES = {
  RFID智能识别: 'RFID-enabled item identification',
  精细库存管控: 'Detailed inventory control',
  全渠道一盘货: 'One inventory pool across channels',
  深度定制WMS: 'Configurable WMS integration',
  弹性产能机制: 'Flexible capacity planning',
  全程监控追溯: 'End-to-end operational traceability',
} as const

export const FOOTWEAR_ENGLISH_STAT_LABELS = {
  发货准确率: 'Dispatch accuracy',
  单仓峰值: 'Single-warehouse peak',
  揽收安排: 'Pickup arrangement',
  合作品牌: 'Partner brands',
} as const

export const FOOTWEAR_ENGLISH_UI = {
  page: {
    unavailable: 'Service content is currently unavailable.',
  },
  hero: {
    crumb: 'Services',
  },
  network: {
    channels: [
      {
        label: 'B2C',
        title: 'E-commerce dispatch',
        desc: 'Orders from multiple platforms are consolidated for inventory checks and dispatch.',
      },
      {
        label: 'B2B',
        title: 'Stores and wholesale',
        desc: 'Store replenishment and bulk allocation follow the receiving arrangement.',
      },
      {
        label: 'O2O',
        title: 'Online and offline coordination',
        desc: 'Store inventory and online orders are connected within the agreed project scope.',
      },
    ],
  },
  fulfillment: {
    tablist: 'Fulfilment stages',
    stages: [
      {
        title: 'Receiving, inspection and RFID put-away',
        steps: [
          ['Receiving', 'Items are received and quantities, SKUs and specifications are checked.'],
          [
            'Inbound inspection',
            'Sampling or full inspection follows the agreed project rules; issues are fed back promptly.',
          ],
          ['RFID put-away', 'Items are coded, recorded and put away with location control.'],
        ],
      },
      {
        title: 'Order release, picking and verification',
        steps: [
          [
            'Order release',
            'Orders from multiple platforms are synchronised and allocated in waves.',
          ],
          [
            'Picking and verification',
            'Electronic labels guide picking and RFID supports error-prevention checks.',
          ],
        ],
      },
      {
        title: 'Quality check, packing and dispatch',
        steps: [
          [
            'Quality check and packing',
            'Items are weighed, checked and packed to the agreed packing standard.',
          ],
          ['Dispatch', 'The dispatch timing follows the approved service-level rule.'],
        ],
      },
    ],
  },
  returns: {
    inspection: 'Returns inspection',
    care: 'Garment care and repair',
  },
  supplement: { label: 'Additional information', heading: 'More service information' },
  cta: {
    label: 'Prepare for a conversation',
    headingStart: 'Start with your items',
    headingEnd: 'and orders.',
    contact: 'Discuss apparel fulfilment requirements',
    cases: 'View cases',
    services: 'Explore services',
    preparation: [
      ['SKU and category', 'Product categories, styles and sizes'],
      ['Sales channels', 'Primary sales platforms and stores'],
      ['Daily and peak order volume', 'Typical volume and event forecast'],
    ],
    condition:
      'Storage, operations, system implementation and value-added services are confirmed around the requirements.',
  },
  faq: {
    label: 'Frequently asked questions',
    heading: 'More questions about apparel fulfilment.',
    description: 'Expand an item for platforms, peak periods, timing and cooperation arrangements.',
  },
} as const
