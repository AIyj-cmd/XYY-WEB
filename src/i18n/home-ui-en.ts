export const homeUiEn = {
  hero: {
    imageAlt: 'XINYIYUAN modern warehouse operation',
    eyebrow: 'APPAREL WAREHOUSING & E-COMMERCE FULFILLMENT · EST. 2011',
    brand: 'XINYIYUAN APPAREL WAREHOUSE',
    title: ['Apparel Cloud Warehousing', 'and E-commerce Fulfillment.'],
    titleAria: 'Apparel Cloud Warehousing and E-commerce Fulfillment.',
    subtitle:
      'For scaled apparel and footwear brands, one workflow connects inbound QC, inventory control, e-commerce order fulfillment, and returns relisting.',
    data: ['direct-operated warehouse space', 'partner brands', 'stores served', 'cities covered'],
    contact: 'Discuss your operation',
    services: 'Estimate warehouse losses →',
  },
  stats: {
    tag: 'OPERATIONS AT A GLANCE',
    heading: ['More than a warehouse:', 'an apparel cloud fulfillment system.'],
    intro:
      'Apparel warehousing, e-commerce order fulfillment, quality inspection, and returns handling coordinated around each brand project.',
    notes: 'Data notes',
    basis: 'Basis of reporting',
    footnote:
      'These are public operating figures. Reporting periods and project scopes follow the relevant operating records.',
    disclaimer:
      'Warehouse area, inspection volume, inventory accuracy and repair results reflect operating statistics and public company information. Results vary by category, order profile, system connection and operating model.',
    tenure: {
      label: 'Operating experience',
      status: 'Warehouse network in coordination',
      aria: 'Fifteen years',
      experience: 'Apparel supply-chain experience',
      coverage: [
        'Warehouse management',
        'Order fulfillment',
        'Returns handling',
        'Inventory coordination',
      ],
      range: '2011 to 2026',
    },
    lifecycle: {
      aria: 'Product lifecycle loop',
      label: 'PRODUCT LIFECYCLE',
      heading: 'One operating system across the product lifecycle',
      steps: [
        'Brand onboarding',
        'Inbound receiving',
        'Inspection routing',
        'Inventory management',
        'Order fulfillment',
        'Returns handling',
        'Ready for resale',
      ],
    },
    cards: {
      warehouse: 'Warehouse scale',
      network: 'Service network',
      inspection: 'Inspection & fulfillment',
      accuracy: 'Inventory coordination',
      skuDetail: 'Management across product categories, styles, colors and sizes',
      accuracyDetail: 'Barcode control and coordinated system workflows',
      inbound: 'Inbound operations',
      returns: 'Returns flow',
    },
  },
  cases: {
    tag: 'SELECTED CASES',
    heading: (brands: string) => `Chosen by ${brands} partner brands`,
    intro:
      'Apparel cloud warehousing and e-commerce fulfillment across apparel, lifestyle goods, beauty, and accessories, covering inventory coordination, returns inspection, and domestic preparation.',
    gallery: 'Selected partner cases. Open a case for its operating context.',
    imageAlt: (name: string) => `${name} operating case`,
    open: 'Open case',
    all: 'View all cases →',
  },
  modal: { close: 'Close case', contact: 'View full case details →' },
  fulfillment: {
    tag: 'FULFILLMENT FLOW',
    heading: 'E-commerce fulfillment end to end, from order sync to delivery feedback.',
    intro:
      'Once orders enter our apparel cloud warehouse system, warehouse and carrier teams coordinate picking, verification, dispatch, and delivery tracking.',
    steps: [
      [
        'Order connection',
        'Marketplace, live-commerce and ERP orders enter one fulfillment queue.',
      ],
      [
        'Warehouse allocation',
        'Inventory, distance, timing and warehouse workload inform the project route.',
      ],
      [
        'Wave picking',
        'System-created picking waves and location checks support accurate handling.',
      ],
      [
        'Dispatch verification',
        'Items, quantities, sizes and order information are checked before release.',
      ],
      [
        'Packing and handover',
        'Packing is arranged against the confirmed requirements before handover.',
      ],
      [
        'Logistics routing',
        'Logistics routing is coordinated around timing, price and risk requirements.',
      ],
      [
        'Delivery confirmation',
        'Tracking, exceptions and delivery status feed back into the fulfillment loop.',
      ],
    ],
  },
  faq: {
    tag: 'FREQUENTLY ASKED QUESTIONS',
    heading: ['More questions about', 'apparel warehousing?'],
    intro:
      'Before working together, brands commonly start with service scope, fulfillment needs and operating arrangements.',
    authority:
      'Data notes: Service and operating data on this page draw on XINYIYUAN operating statistics. Details follow the relevant reporting period and operating records.',
    cta: {
      eyebrow: 'PLAN A CONVERSATION',
      heading: ['Shape a fulfilment plan', 'around your operation'],
      description:
        'Whether onboarding a new brand, switching apparel warehouses, scaling e-commerce fulfillment, or improving returns handling, start with your products, orders, and channels.',
      action: 'Discuss your operation',
      preparationTitle: 'What we can map together',
      preparation: [
        [
          'Warehousing and fulfillment',
          'Discuss inventory control, picking, verification and dispatch against SKU volume, daily orders and peak forecasts.',
        ],
        [
          'Channels and network configuration',
          'Review warehouse needs across e-commerce, store replenishment and domestic preparation.',
        ],
        [
          'Returns and supporting services',
          'Map inspection, garment care, relisting and systems needs against the operating flow.',
        ],
      ],
      condition:
        'An initial outline is enough to begin; service scope and commercial terms are confirmed by project.',
    },
  },
  solutions: {
    tag: 'CORE SOLUTIONS',
    dashboard: 'OTD logistics operations platform · system interface',
    dashboardAlt: 'OTD order and fulfillment dashboard',
    qualityAria: 'Quality-inspection capability with Guangzhou Inspection Group',
    quality: [
      'Quality-control team in partnership with Guangzhou Inspection Group',
      'Inspection follows AQL 1.0–6.5; technicians receive training and certification from experienced Guangzhou Inspection Group instructors.',
    ],
    scenarios: 'Operating scenarios',
    fee: [
      'Commercial note:',
      'System access carries no separate usage fee; implementation, interface coordination and custom development are confirmed by project.',
    ],
    bySlug: {
      'cloud-warehouse': {
        badge: 'Apparel hanging storage',
        caption: ['Climate-controlled storage', 'Classified storage', 'Barcode control'],
        problem:
          'As orders grow more complex, brands need warehousing built for apparel and e-commerce fulfillment.',
        scenarios: ['Live commerce', 'Brand retail', 'Physical stores'],
        href: '/en/apparel-fulfillment',
        link: 'Explore omnichannel apparel fulfillment →',
      },
      'quality-inspection': {
        badge: 'Returns inspection operations',
        caption: ['Appearance check', 'Interior check', 'Accessory check', 'Condition routing'],
        problem:
          'The challenge with a return is deciding whether it can enter the next saleable step.',
        scenarios: [
          'E-commerce returns',
          'Peak-period returns',
          'Store returns',
          'Supplier returns',
        ],
        href: '/en/returns-inspection',
        link: 'Explore returns inspection →',
      },
      'logistics-cloud': {
        badge: 'Digital operations center',
        caption: [
          'Order fulfillment',
          'Inventory sync',
          'Logistics monitoring',
          'Exception alerts',
          'Delivery feedback',
        ],
        problem:
          'When platform, warehouse and logistics data are separate, fulfillment status is difficult to see clearly.',
        scenarios: [
          'Multi-platform orders',
          'Multi-warehouse coordination',
          'Logistics routing',
          'Exception alerts',
          'System connections',
        ],
        href: '/en/digital-operations',
        link: 'Explore digital operations →',
      },
    },
  },
  digital: {
    name: 'Yundao smart shipping platform',
    subtitle: 'Smart shipping coordination for retail stores',
    features: [
      'Unified carrier connection',
      'Route matching',
      'Forward and return-shipping coordination',
      'Tracking, exception handling and reporting',
    ],
    flow: 'Smart comparison | Nationwide coverage | Dedicated support | Reporting',
    badge: 'Smart shipping platform',
    problem:
      'Store-shipping channels can be fragmented and pricing opaque; teams need one way to coordinate transport resources.',
    description:
      'Information and operating data coordinate transport resources for stores, e-commerce platforms and organizations across outbound and reverse shipping.',
    fee: [
      'Commercial note:',
      'Route availability and quoted terms are confirmed for each shipment plan.',
    ],
    link: 'Explore smart shipping →',
    href: '/en/smart-shipping',
    visual: 'Smart shipping operations flow',
    interfaces: [
      'Logistics waybill management interface',
      'Order-connection interface',
      'Dispatch-alert interface',
      'Dispatch-report interface',
    ],
  },
} as const
