export const FOOTWEAR_STORY_EN = {
  hero: {
    location: 'Breadcrumb',
    video: 'Inside a XINYIYUAN apparel warehouse',
    play: 'Play video',
    pause: 'Pause video',
    contact: 'Discuss a plan',
    operations: 'See warehouse workflow',
  },
  goods: {
    heading: ['Every item starts with', 'style, colour and size'],
    garmentAlt: 'A XINYIYUAN team member checks a grey top at a workbench',
    garmentCaption: 'Garment inspection',
    shoeAlt: 'An inspector checks a light-coloured shoe at a workbench',
    shoeCaption: 'Footwear inspection',
  },
  network: {
    heading: 'One inventory pool across channels',
    partialHeading: 'Channels and systems',
    south: 'South China apparel fulfilment',
    east: 'East China apparel fulfilment',
    hub: ['Shared', 'inventory'],
  },
  workroom: {
    heading: 'From receiving to dispatch',
    labels: ['Receiving', 'Order handling', 'Dispatch'],
    inboundAlt: 'Apparel stored in designated bays in a XINYIYUAN warehouse',
    ordersAlt: 'A warehouse operator scans goods with a handheld device before dispatch',
    outboundAlt: 'An operator prepares outbound goods at a packing station in Zhaoqing',
  },
  practice: {
    heading: 'Daily dispatch and peak-season planning',
    dispatchAlt: 'Parcels and sorting stations on a conveyor at a XINYIYUAN warehouse',
    dispatchCaption: 'Outbound conveyance and sorting',
    whitepaper: 'Read the peak-season warehousing whitepaper summary',
    returnsHeading: 'How returned stock becomes saleable again',
    returnsDescription:
      'Returned goods are checked and graded against the brand’s agreed standards. Saleable items go back into stock. Items that need care or repair are inspected again before their next destination is decided.',
    inspectionAlt: 'A XINYIYUAN inspector unfolds an item of clothing to check its condition',
    inspectionCaption: 'Returns verification and inspection',
    careAlt: 'A XINYIYUAN team member presses a garment with an iron',
    careCaption: 'Garment finishing',
  },
  cases: {
    heading: 'Womenswear fulfilment',
    introduction:
      'New stock is recorded by style, colour and size to support e-commerce dispatch and store replenishment. For returned garments, teams check tags, marks and seams before grading items and returning suitable stock to inventory.',
    ur: {
      category: 'Fast-fashion womenswear',
      warehouseWork:
        'The project’s operating records cover inbound stock, B2C and B2B fulfilment, and returns handling.',
    },
    inman: {
      name: 'Inman',
      category: 'Cotton and linen apparel',
      warehouseWork:
        'A shared inventory pool coordinates online and offline operations, keeps platform stock in sync and supports dispatch across platforms.',
    },
  },
  fieldnotes: {
    heading: 'From onboarding to daily operations',
    dropshipping: {
      title: 'Order-by-order fulfilment from your own stock',
      description:
        'Brands supply their own stock and a list of styles, colours and sizes. The warehouse creates item records, manages inventory and picks and packs each order. Store replenishment and returns inspection can be included by agreement.',
    },
    migration: {
      title: 'Apparel warehouse transfer checklist',
      description:
        'When moving from an existing warehouse or in-house dispatch, the brand and warehouse teams can use these four steps to agree who handles stock, orders and returns.',
      steps: [
        {
          title: 'Reconcile stock at the current warehouse',
          description:
            'Count by style, colour, size and barcode. Separate saleable, pending-inspection and in-transit stock, and agree who resolves discrepancies.',
        },
        {
          title: 'Connect systems and run test orders',
          description:
            'Check platform and SKU mappings, then verify order release, picking and packing, tracking updates and inventory deductions.',
        },
        {
          title: 'Transfer stock and switch order routing in batches',
          description:
            'Confirm receiving, stock counts and put-away for each batch. Agree when each channel switches and how exceptions will be handled.',
        },
        {
          title: 'Hand over in-transit goods and returns',
          description:
            'Record unshipped orders, in-transit parcels and open returns. Agree which warehouse handles each item and what each team will reconcile.',
        },
      ],
    },
    operations: {
      title: 'Seasonal changeovers and broken size runs',
      description:
        'Check stock by style, colour and size to find gaps in size runs. The brand decides how to replenish or handle remaining stock, and the warehouse updates its records. Pre-order operations follow the expected arrival and sales schedules.',
    },
  },
} as const
