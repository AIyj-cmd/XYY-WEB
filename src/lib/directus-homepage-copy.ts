import type { SiteLocale } from '@/i18n/routes'
import { requestSingleton } from './directus-client'
import { fallbackForUnavailable, invalidDirectusData } from './directus/request-state'
import {
  assertHomepageCopyFields,
  emptyHomepageCopy,
  homepageCopyFromRecord,
  HOMEPAGE_COPY_FIELDS,
  type HomepageCopy,
} from './homepage-copy'
import type { HomepageContentRecord } from './directus-homepage-copy-types'

const published = { status: { _eq: 'published' } }

export async function getHomepageCopy(
  locale: SiteLocale,
  fallback: HomepageCopy
): Promise<HomepageCopy> {
  try {
    const row = await requestSingleton<HomepageContentRecord>('homepage_content', {
      filter: published,
      fields: ['id', 'status', ...HOMEPAGE_COPY_FIELDS],
    })
    if (!row || row.status === 'draft' || row.status === 'archived') return emptyHomepageCopy()
    if (row.status !== 'published') {
      throw invalidDirectusData('homepage_content', 'read_singleton', 'invalid_data')
    }
    try {
      assertHomepageCopyFields(row)
      return homepageCopyFromRecord(locale, row)
    } catch (error) {
      throw invalidDirectusData('homepage_content', 'read_singleton', 'invalid_data', error)
    }
  } catch (error) {
    return fallbackForUnavailable(error, fallback)
  }
}
