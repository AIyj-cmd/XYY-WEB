export const DIGITAL_OPERATIONS_CHINESE = {
  breadcrumb: '物流数字化能力',
} as const

export const DIGITAL_OPERATIONS_ENGLISH = {
  title: 'Logistics Digital Operations',
  description:
    'A logistics control layer that connects order, inventory, warehouse execution, tracking and delivery status for coordinated fulfilment.',
  breadcrumb: 'Digital operations',
  hero: {
    heading: ['Orders, inventory', 'and fulfilment, in sync.'],
    lead: 'Not another back office: a way to make existing order, warehouse and logistics information visible, connected and traceable.',
    action: 'Discuss a systems connection',
    actionAria: 'Discuss a systems connection',
    imageAlt: 'XINYIYUAN logistics control layer order and fulfilment dashboard',
    caption: 'Order, warehouse and logistics status dashboard',
  },
  modules: {
    heading: ['One fulfilment flow,', 'not a set of disconnected systems.'],
    intro:
      'Capability is arranged around the journey from an order entering the warehouse to completed delivery, reducing status gaps instead of adding tools.',
  },
  chain: {
    imageAlt: 'System architecture for coordinated logistics operations',
    heading: ['Keep operating status', 'moving continuously forward.'],
  },
  proof: {
    eyebrow: 'DIGITAL OPERATIONS',
    heading: ['Discuss your', 'integration needs'],
    description:
      'Connection method, data fields, permission scope and implementation timeline are confirmed against the operating flow and project plan.',
    action: 'Discuss a systems connection',
    preparationAria: 'Information to prepare for a systems connection discussion',
    preparation: [
      { label: 'Connection method', detail: 'Existing systems and interface arrangement' },
      { label: 'Data fields', detail: 'Data that needs to be connected' },
      {
        label: 'Permissions and implementation timeline',
        detail: 'Permission requirements and project arrangement',
      },
    ],
  },
  modulesList: [
    [
      '01',
      'Order coordination',
      'Bring platform, store and enterprise orders into one fulfilment queue.',
    ],
    [
      '02',
      'Inventory status',
      'Review inventory and saleable status by item, location and channel.',
    ],
    [
      '03',
      'Warehouse execution',
      'Connect receiving, put-away, picking, checking, packing and dispatch status.',
    ],
    [
      '04',
      'Logistics fulfilment',
      'Bring together waybills, tracking, delivery confirmation and exception status.',
    ],
    [
      '05',
      'Exception loop',
      'Keep identification, handling and feedback records in a traceable path.',
    ],
    [
      '06',
      'Interface configuration',
      'Support Qimen, EDI, API and project-confirmed custom interfaces.',
    ],
  ],
  chainSteps: [
    [
      'Order intake',
      'Orders from platforms, stores and business systems enter one fulfilment queue.',
    ],
    ['Warehouse execution', 'Inventory, operations and checking status update through processing.'],
    [
      'Logistics feedback',
      'Waybill, tracking, delivery and exception results return to the business flow.',
    ],
  ],
  integration: {
    kicker: 'SYSTEMS INTEGRATION',
    heading: 'ERP, WMS and order-inventory connection',
    steps: [
      [
        '01',
        'Map operating flows and data fields',
        'Confirm e-commerce, mini-program and retail store restocking scenarios alongside existing ERP, WMS or OMS versions and the order, SKU, stock and channel fields to exchange.',
      ],
      [
        '02',
        'Confirm interfaces and joint testing',
        'Drawing on prior ERP connection experience such as Jushuitan and Baison E3, verify specific software versions, Qimen, EDI, API or project-specific interfaces, and test order intake, warehouse status and dispatch callbacks end to end.',
      ],
      [
        '03',
        'Track dispatch callbacks and exceptions',
        'Monitor waybills, carrier tracking, delivery confirmation and exceptions with traceable handling records. Stock alerts and replenishment triggers can be scoped during project review.',
      ],
    ],
  },
  exceptions: {
    kicker: 'OPERATING CHECKS',
    heading: 'Order, inventory and logistics exception checks',
    steps: [
      [
        '01',
        'Verify order arrival in the warehouse',
        'Cross-check order source, ID, SKU and quantity against warehouse receipt records after import to isolate missed, duplicated or mismatched orders across channels.',
      ],
      [
        '02',
        'Reconcile stock and cycle-count variances',
        'Compare saleable stock, physical goods and pending units alongside return restocking entries, aligning WMS, RFID counts and brand spreadsheets before tracing gaps.',
      ],
      [
        '03',
        'Match returns records to original orders',
        'Link returns receiving, grading and relisting entries back to original orders so saleable stock, repair items, shortages and damaged units remain auditable.',
      ],
      [
        '04',
        'Separate dispatch from carrier pickup',
        'A generated waybill number does not confirm carrier collection: check waybill creation, warehouse handover, carrier pickup and transit scans before escalating delays.',
      ],
      [
        '05',
        'Define reporting metrics by project',
        'Document exception categories, throughput and productivity definitions needed for operational reporting so measurement scope is confirmed during onboarding.',
      ],
    ],
  },
} as const
