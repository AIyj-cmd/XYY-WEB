import type { FeatureItem, StatItem } from '@/data/service/types'
import type { DirectusItem, SortedDirectusItem } from './directus/record'
import type { ContactLeadRecord } from './contact/record'
export type { ContactLeadRecord } from './contact/record'
import type { BrandClaimKey } from './claims'
import type { EnglishNewsRecord } from './news-english-types'
import type { HomepageContentRecord } from './directus-homepage-copy-types'
export type { HomepageContentRecord } from './directus-homepage-copy-types'

export interface HomepageStat extends SortedDirectusItem {
  claimKey?: BrandClaimKey
  value: string
  label: string
  unit: string
  detail: string
}

export interface Service extends SortedDirectusItem {
  slug: string
  icon: string
  name: string
  subtitle: string
  description: string
  features: string[]
}

export interface Warehouse extends SortedDirectusItem {
  name: string
  city: string
  since: string
  address: string
  park: string
  rent: string
  height: string
  highlight: string
}

export interface Case extends DirectusItem {
  sort?: number
  slug?: string
  category: string
  label: string
  name?: string | null
  full_name?: string | null
  accent?: string | null
  case_description?: string | null
  stats?: Array<{ label: string; value: string; unit: string }> | null
  metrics: string
  details: string
  tags: string[]
  img: string
  image_file?: string | null
  date_updated?: string | null
}

export interface NewsArticle extends DirectusItem {
  title: string
  slug: string
  summary: string
  content?: string
  cover_image?: string
  category: string
  published_at: string
  date_created?: string
  date_updated?: string | null
}

export interface FaqRecord extends SortedDirectusItem {
  page_key?: string | null
  question: string
  answer: string
  faq_page: number | FaqPageRecord
  date_created?: string
  date_updated?: string | null
}

export interface FaqPageRecord extends SortedDirectusItem {
  key: string
  name: string
}

export interface FaqItem {
  q: string
  a: string
}

export interface CaseDetailRecord extends DirectusItem {
  label: string
  slug: string
  name: string
  full_name: string
  accent: string
  description: string
}

export interface CaseStatRecord extends SortedDirectusItem {
  case_slug: string
  label: string
  value: string
  unit: string
}

export interface PublicationRecord extends SortedDirectusItem {
  issue: number
  title: string
  season: string
  summary: string
  cover: string
  pdf: string
  cover_file?: string | null
  pdf_file?: string | null
  date: string
  is_latest: boolean
}

export interface ServicePageRecord extends DirectusItem {
  slug: string
  title: string
  description: string
  breadcrumb_label: string
  eyebrow: string
  h1: string
  h1sub: string
  hero_desc: string
  img_src: string
  hero_image?: string | null
  img_alt: string
  content_desc: string
  features_label: string
  stats?: StatItem[] | null
  features?: FeatureItem[] | null
}

export interface ServiceStatRecord extends SortedDirectusItem, StatItem {
  service_slug: string
}

export interface ServiceFeatureRecord extends SortedDirectusItem, FeatureItem {
  service_slug: string
}

export interface AboutContentRecord extends DirectusItem {
  key: string
  overview: string
  hero_description: string
}

export interface AboutHistoryRecord extends SortedDirectusItem {
  year: string
  subtitle: string
  text: string
  img: string
  image_file?: string | null
}

export interface AboutHonorRecord extends SortedDirectusItem {
  title: string
  image: string
  image_file?: string | null
}

export interface SiteSettingsRecord extends DirectusItem {
  key: string
  phone: string
  headquarters_label: string
  headquarters_address: string
  icp: string
  footer_description: string
}

export type DirectusSchema = {
  homepage_content: HomepageContentRecord[]
  homepage_stats: HomepageStat[]
  services: Service[]
  warehouses: Warehouse[]
  news: NewsArticle[]
  english_news: EnglishNewsRecord[]
  cases: Case[]
  faqs: FaqRecord[]
  faq_pages: FaqPageRecord[]
  case_details: CaseDetailRecord[]
  case_stats: CaseStatRecord[]
  publications: PublicationRecord[]
  service_pages: ServicePageRecord[]
  service_stats: ServiceStatRecord[]
  service_features: ServiceFeatureRecord[]
  about_content: AboutContentRecord[]
  about_history: AboutHistoryRecord[]
  about_honors: AboutHonorRecord[]
  site_settings: SiteSettingsRecord[]
  contact_leads: ContactLeadRecord[]
}

export type DirectusCollection = keyof DirectusSchema
