import { HOME_FAQS, HOME_SERVICE_FALLBACKS, HOME_STATS_FALLBACKS } from '@/data/home'
import { englishClaim } from '@/i18n/claims'
import {
  HOME_SERVICE_APPROVED_TEMPLATE_SOURCES,
  HOME_SERVICE_PUBLISHED_SOURCES,
} from '@/i18n/home-service-sources'
import type { FaqItem, HomepageStat, Service } from '@/lib/directus'

const reportHomeOmission = (scope: string, key: string) =>
  console.warn(`[i18n:home] omitted ${scope}: ${key}`)

const statCopy: Record<string, [string, string]> = {
  partnerBrands: ['Partner brands', 'Apparel and related consumer categories'],
  warehouseArea: [
    'Direct-operated warehouse space',
    'Warehouse network across South, East and Central China',
  ],
  coveredCities: ['Cities covered', 'Fulfillment and transport service network'],
  managedSkus: ['Managed SKUs', 'Style, color and size control for apparel'],
  newGoodsInspectionAnnual: ['New-goods inspection', 'Inspection against confirmed project rules'],
  returnInspectionAnnual: ['Returns inspection', 'Inspection, routing and relisting support'],
  inventoryAccuracy: ['Inventory accuracy', 'Coordinated systems and warehouse workflows'],
  servedStores: ['Stores served', 'Chain and omnichannel retail operations'],
}

export function translateHomeStats(items: HomepageStat[]): HomepageStat[] {
  return items.flatMap((item) => {
    const source = HOME_STATS_FALLBACKS.find((candidate) => candidate.claimKey === item.claimKey)
    const copy = item.claimKey ? statCopy[item.claimKey] : undefined
    if (
      !source ||
      !copy ||
      source.id !== item.id ||
      source.value !== item.value ||
      source.unit !== item.unit ||
      source.label !== item.label ||
      source.detail !== item.detail
    ) {
      reportHomeOmission('stat', item.claimKey || String(item.id))
      return []
    }
    if (!source.claimKey) {
      reportHomeOmission('stat', String(item.id))
      return []
    }
    const presentation = englishClaim(source.claimKey, 'home')
    const match = presentation.match(/^([\d,]+\+?)(.*)$/)
    if (!match) {
      reportHomeOmission('stat', source.claimKey)
      return []
    }
    return [{ ...item, value: match[1], unit: match[2], label: copy[0], detail: copy[1] }]
  })
}

const serviceCopy: Record<
  string,
  Pick<Service, 'name' | 'subtitle' | 'description' | 'features'>
> = {
  'cloud-warehouse': {
    name: 'Apparel cloud warehousing & fulfillment',
    subtitle: 'One inventory pool across channels',
    description:
      'Receiving, apparel warehousing, e-commerce order fulfillment, and returns handling coordinated for apparel brands.',
    features: [
      `Dispatch accuracy ${englishClaim('shippingAccuracy', 'home')}; inventory accuracy ${englishClaim('inventoryAccuracy', 'home')}`,
      englishClaim('shippingSla', 'home'),
      `Single-warehouse daily peak ${englishClaim('singleWarehousePeak', 'home')}`,
      'RFID, electronic labels and dispatch checks support style-color-size control',
    ],
  },
  'quality-inspection': {
    name: 'Returns inspection and garment care',
    subtitle: `${englishClaim('recognizableAnomalies', 'home')} of apparel anomalies; returns inspection and relisting within ${englishClaim('returnTurnaround', 'home')}`,
    description:
      'Unpacking, condition grading, cleaning, repair and relisting are arranged against agreed brand requirements.',
    features: [
      `${englishClaim('recognizableAnomalies', 'home')} of apparel anomalies can be identified`,
      `Returns inspection and relisting within ${englishClaim('returnTurnaround', 'home')}`,
      `Repair success rate ${englishClaim('repairSuccessRate', 'home')}`,
      'Repair areas and reinspection follow brand standards',
    ],
  },
  'logistics-cloud': {
    name: 'Logistics operations coordination',
    subtitle: 'Six connected operating modules with the OTD logistics platform',
    description:
      'Orders, inventory, warehouse operations, logistics tracking and delivery data are coordinated for exception visibility and fulfillment review.',
    features: [
      'Connected order and inventory workflows',
      'Visible logistics milestones and exceptions',
      'Integration planning for Qimen, EDI, API and project interfaces',
      'Online work orders and operating reports for review',
    ],
  },
}

export function translateHomeServices(items: Service[]): Service[] {
  return items.flatMap((item) => {
    const source = [
      ...HOME_SERVICE_FALLBACKS,
      ...HOME_SERVICE_PUBLISHED_SOURCES,
      ...HOME_SERVICE_APPROVED_TEMPLATE_SOURCES,
    ].find(
      (candidate) =>
        candidate.slug === item.slug &&
        candidate.name === item.name &&
        candidate.subtitle === item.subtitle &&
        candidate.description === item.description &&
        candidate.features.length === item.features.length &&
        candidate.features.every((feature, index) => feature === item.features[index])
    )
    const copy = serviceCopy[item.slug]
    if (!source || !copy) {
      reportHomeOmission('service', item.slug)
      return []
    }
    return [{ ...item, ...copy }]
  })
}

const faqCopy: Record<string, [string, string]> = {
  'faq-home-01': [
    'What does Guangzhou XINYIYUAN Supply Chain Management Co., Ltd. do?',
    'Founded in 2011, Guangzhou XINYIYUAN Supply Chain Management Co., Ltd. (XINYIYUAN) focuses on apparel and footwear supply chain services across three core areas: apparel quality inspection centers, apparel warehousing and fulfillment centers (a three-tier CDC/RDC/FDC warehouse network), and the Yundao smart shipping platform. It supports B2C e-commerce, B2B store replenishment, and O2O omnichannel fulfillment with configurable inbound inspection, returns care, and systems integration.',
  ],
  'faq-home-02': [
    'How many warehouses does XINYIYUAN operate and where are they located?',
    `XINYIYUAN operates ${englishClaim('warehouseArea', 'home')} of direct-operated warehouse space across 12 warehouse locations in South China's Pearl River Delta and East China's Yangtze River Delta, including Guangzhou Huangpu, Panyu Xingtai, Zengcheng Central, Dongguan Zhigu, Langzhou, Qiaotou, Dongguan Yungu, Foshan Hongsheng, and Zhaoqing, as well as Kunshan Huaqiao, Shanghai Qingpu Huijin, and Hefei Lianya, alongside Central China origin-warehouse coordination by project. Active locations and capacity are confirmed per project plan.`,
  ],
  'faq-home-03': [
    'How long does apparel returns inspection take before relisting?',
    `Returns inspection and relisting are completed within ${englishClaim('returnTurnaround', 'home')}, averaging 4 hours for unpacking and 12 hours for inspection across receiving, unpacking verification, grading, garment care, and relisting. Specific grading criteria, peak-season schedules, and bulk-return workflows follow the agreed contract.`,
  ],
  'faq-home-04': [
    "What are XINYIYUAN's garment defect repair capabilities?",
    `XINYIYUAN identifies ${englishClaim('recognizableAnomalies', 'home')} of apparel and footwear defects across 7 categories under AQL standards and operates 9 specialized repair zones (automated pressing, hand pressing, odor airing, manual spot cleaning, trim and accessory repair, sewing and mending, footwear repair, dry and wet cleaning, and label or tag replacement), with a ${englishClaim('repairSuccessRate', 'home')} repair success rate followed by secondary inspection against brand standards.`,
  ],
  'faq-home-05': [
    'How many garments does XINYIYUAN inspect annually, and what is its single-warehouse peak?',
    `Based on XINYIYUAN operating records, annual inspection volume reaches ${englishClaim('returnInspectionAnnual', 'home')} for returns and ${englishClaim('newGoodsInspectionAnnual', 'home')} for new goods, with a single-warehouse daily peak of ${englishClaim('singleWarehousePeak', 'home')}, ${englishClaim('shippingAccuracy', 'home')} dispatch accuracy, and ${englishClaim('inventoryAccuracy', 'home')} inventory accuracy. Reporting periods and service terms follow operating records and project agreements.`,
  ],
  'faq-home-06': [
    'How many brands and stores does XINYIYUAN serve, and how can I request a quote?',
    `XINYIYUAN serves ${englishClaim('partnerBrands', 'home')} partner brands and ${englishClaim('servedStores', 'home')} retail stores across ${englishClaim('coveredCities', 'home')} cities, managing ${englishClaim('managedSkus', 'home')}. To request a fulfillment or inspection proposal, submit your product category, SKU count, daily order volume, sales channels, and warehouse requirements via the contact page.`,
  ],
}

export function translateHomeFaqs(items: FaqItem[]): FaqItem[] {
  return items.flatMap((item) => {
    const source = HOME_FAQS.find((candidate) => candidate.q === item.q && candidate.a === item.a)
    const copy = source ? faqCopy[source.contentKey] : undefined
    if (!copy) {
      reportHomeOmission('faq', source?.contentKey || 'unknown')
      return []
    }
    return [{ q: copy[0], a: copy[1] }]
  })
}
