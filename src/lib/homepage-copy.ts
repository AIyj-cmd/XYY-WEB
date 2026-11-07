import { homeUi } from '@/i18n/home-ui'
import type { SiteLocale } from '@/i18n/routes'
import {
  homepageCopyHasForbiddenNumeric,
  homepageCopyMaxLength,
  isValidHomepageCopyText,
} from '../../config/homepage-copy-validation.mjs'

export const HOMEPAGE_COPY_FIELDS = [
  'zh_hero_title_first',
  'zh_hero_title_second',
  'zh_hero_subtitle',
  'zh_hero_contact_label',
  'zh_hero_services_label',
  'zh_cta_heading_first',
  'zh_cta_heading_second',
  'zh_cta_description',
  'zh_cta_action_label',
  'en_hero_title_first',
  'en_hero_title_second',
  'en_hero_subtitle',
  'en_hero_contact_label',
  'en_hero_services_label',
  'en_cta_heading_first',
  'en_cta_heading_second',
  'en_cta_description',
  'en_cta_action_label',
] as const

export type HomepageCopyField = (typeof HOMEPAGE_COPY_FIELDS)[number]

export interface HomepageCopy {
  hero: {
    titleLines: readonly [string, string]
    subtitle: string
    contactLabel: string
    servicesLabel: string
  }
  cta: {
    headingLines: readonly [string, string]
    description: string
    actionLabel: string
  }
}

export type HomepageCopyRecord = Partial<Record<HomepageCopyField, string | null>>

const empty = (): HomepageCopy => ({
  hero: { titleLines: ['', ''], subtitle: '', contactLabel: '', servicesLabel: '' },
  cta: { headingLines: ['', ''], description: '', actionLabel: '' },
})

function prefix(locale: SiteLocale) {
  return locale === 'en' ? 'en' : 'zh'
}

function field(locale: SiteLocale, name: string): HomepageCopyField {
  return `${prefix(locale)}_${name}` as HomepageCopyField
}

function staticText(locale: SiteLocale) {
  const copy = homeUi(locale)
  return {
    [field(locale, 'hero_title_first')]: copy.hero.title[0],
    [field(locale, 'hero_title_second')]: copy.hero.title[1],
    [field(locale, 'hero_subtitle')]: copy.hero.subtitle,
    [field(locale, 'hero_contact_label')]: copy.hero.contact,
    [field(locale, 'hero_services_label')]: copy.hero.services,
    [field(locale, 'cta_heading_first')]: copy.faq.cta.heading[0],
    [field(locale, 'cta_heading_second')]: copy.faq.cta.heading[1],
    [field(locale, 'cta_description')]: copy.faq.cta.description,
    [field(locale, 'cta_action_label')]: copy.faq.cta.action,
  } as Record<HomepageCopyField, string>
}

export function homepageCopyFallback(locale: SiteLocale): HomepageCopy {
  return homepageCopyFromRecord(locale, staticText(locale))
}

export function emptyHomepageCopy(): HomepageCopy {
  return empty()
}

function validText(value: unknown, name: HomepageCopyField) {
  if (value === null || value === undefined) return ''
  const maxLength = homepageCopyMaxLength(name)
  if (!isValidHomepageCopyText(value, maxLength)) {
    if (typeof value === 'string' && homepageCopyHasForbiddenNumeric(value)) {
      throw new Error(`homepage_copy_claim_number_forbidden field=${name}`)
    }
    throw new Error(`invalid_homepage_copy_field=${name}`)
  }
  return value as string
}

export function homepageCopyFromRecord(
  locale: SiteLocale,
  record: HomepageCopyRecord
): HomepageCopy {
  const read = (name: string) => validText(record[field(locale, name)], field(locale, name))
  return {
    hero: {
      titleLines: [read('hero_title_first'), read('hero_title_second')],
      subtitle: read('hero_subtitle'),
      contactLabel: read('hero_contact_label'),
      servicesLabel: read('hero_services_label'),
    },
    cta: {
      headingLines: [read('cta_heading_first'), read('cta_heading_second')],
      description: read('cta_description'),
      actionLabel: read('cta_action_label'),
    },
  }
}

export function assertHomepageCopyFields(record: object) {
  const missing = HOMEPAGE_COPY_FIELDS.filter((name) => !Object.hasOwn(record, name))
  if (missing.length) throw new Error(`missing_homepage_copy_fields=${missing.join(',')}`)
}
