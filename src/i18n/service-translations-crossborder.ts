import { englishClaim } from './claims'
import type { ServicePageContent } from '@/lib/directus-content-queries'
import type { FaqItem } from '@/data/service'

const turnaround = englishClaim('returnTurnaround', 'service:kuajing-yuncang')

export const CROSSBORDER_ENGLISH_CONTENT: ServicePageContent = {
  title: 'China-Based Apparel Fulfillment & Export Prep',
  description:
    'China-based warehousing, project-specific QC inspection, relabeling, repacking and returns handling for global apparel brands. Transport and customs responsibilities follow the contract.',
  eyebrow: 'Cross-border fulfillment · China-based warehousing and export prep',
  h1: 'China-Based Apparel Fulfillment & Export Prep',
  h1sub: 'Origin (China) warehousing · QC inspection · relabeling and export prep',
  breadcrumbLabel: 'Cross-border fulfillment',
  heroDesc:
    'With Guangzhou as its South China origin hub, XINYIYUAN supports China-based stock preparation, export prep and direct dispatch for Shopify, TikTok Shop, Amazon FBA, WooCommerce and marketplace brands, plus China-side processing of overseas returns. The Urbanic project handles 18–23 million units annually.',
  imgSrc: '/w-crossborder-cloud-hero.webp',
  imgAlt: 'China-based apparel warehousing and export prep for cross-border brands',
  contentDesc:
    'Built for global apparel brands needing China-based warehousing, QC inspection, relabeling, export repacking and returns handling. Guangzhou serves as the core origin warehouse hub, coordinating Dedicated DDP Direct Lines (e.g., YunExpress, 4PX) & Express Carriers where agreed. Export declarations, customs clearance and transport responsibilities follow the project contract. The Urbanic case involves annual handling in the tens of millions of units.',
  featuresLabel: 'Cross-border services',
  stats: [
    { stat: '10m+ units', label: 'Handling scale', sub: 'Urbanic cooperation case' },
    {
      stat: turnaround,
      label: 'Origin (China) returns processing',
      sub: 'Inspection and secondary handling',
    },
    {
      stat: 'AQL 1.0–6.5',
      label: 'Partner QC team',
      sub: 'Customer and destination-market standards',
    },
    {
      stat: 'DDP & Express',
      label: 'Logistics coordination',
      sub: 'Dedicated DDP direct lines & express carriers',
    },
  ],
  features: [
    {
      title: 'China-based stock preparation',
      desc: 'Supports China-based receiving, storage, QC inspection, relabeling and export repacking for Shopify, TikTok Shop, Amazon FBA, WooCommerce and other cross-border projects, followed by carrier handover under the agreed plan.',
    },
    {
      title: 'Project-specific inspection',
      desc: 'Inspection follows standards confirmed by the brand and destination market. The QC team working with Guangzhou Inspection Group performs AQL 1.0–6.5 sampling and provides English reports as agreed for the project.',
    },
    {
      title: 'Relabeling and repacking',
      desc: 'Multilingual care labels, outer polybags or cartons and barcodes such as FNSKU/EAN can be replaced to the destination-market specifications supplied and approved by the brand. Compliance responsibilities follow the contract.',
    },
    {
      title: 'Cross-border returns handling',
      desc: `After parcels reach the XINYIYUAN China warehouse, inspection and secondary handling are completed within ${turnaround}. Grading and disposition standards are confirmed for the cross-border project and brand.`,
    },
    {
      title: 'Logistics resource coordination',
      desc: 'Dedicated DDP Direct Lines (e.g., YunExpress, 4PX) & Express Carriers can be coordinated, with available tracking milestones returned. Export declarations, customs clearance and transport responsibilities follow the project contract.',
    },
    {
      title: 'Cross-border project support',
      desc: 'Workflows can combine Origin (China) stock preparation, export packing and reverse handling for overseas returns. Both parties confirm the exact service scope.',
    },
  ],
}

export const CROSSBORDER_ENGLISH_FAQS: FaqItem[] = [
  {
    q: 'Which cross-border platforms can XINYIYUAN support?',
    a: 'China-based warehousing, export prep and returns workflows can be configured for Shopify, TikTok Shop, Amazon FBA and WooCommerce, as well as marketplaces such as Shopee, Lazada, Temu, AliExpress and Tmall Global. Interfaces, labels, packaging and inspection follow current platform requirements and the specifications supplied by your brand.',
  },
  {
    q: 'How are returns handled after arriving from overseas?',
    a: `After parcels reach our China warehouse, the workflow can include unpacking and receiving, order and SKU checks, inspection grading, repair routing and re-listing. Inspection and secondary handling are completed within ${turnaround}. This warehouse timing excludes international transit, export declarations and customs clearance; responsibilities follow the contract. Grading and disposition follow your brand requirements.`,
  },
  {
    q: 'What needs to be confirmed before relabeling or repacking?',
    a: 'Your brand first provides label and packing specifications for the destination market, sales channel and garments. XINYIYUAN follows approved templates for multilingual care labels, FNSKU/EAN barcodes and outer packaging, retaining processing records. Regulatory assessment, product compliance and final label content remain with the responsible party specified in the contract.',
  },
  {
    q: 'How do cross-border export prep and standard warehousing charges differ?',
    a: 'Both use a storage-volume and handling-volume fee structure. Additional export services, such as multilingual relabeling, English AQL reports and Dedicated DDP Direct Lines or express carrier coordination, are quoted as separate line items. Pricing depends on product category, monthly order volume and service scope; submit an inquiry below for a project quotation.',
  },
  {
    q: 'Is there a published cross-border customer case?',
    a: 'Urbanic, a cross-border fast-fashion brand serving India and the UK, is a published XINYIYUAN case. Its scope includes B2B and B2C warehousing, inspection, packing, putaway, inventory management and dispatch packing. Published annual figures are 18–23 million units dispatched, 8–14 million inspected and 15–20 million packed; definitions follow the case materials.',
  },
]
