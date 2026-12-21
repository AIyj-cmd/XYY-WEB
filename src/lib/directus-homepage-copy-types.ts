import type { DirectusItem } from './directus/record'
import type { HomepageCopyRecord } from './homepage-copy'
import type { CmsHomepageStatReference } from './claims/cms'

export interface HomepageContentRecord extends DirectusItem, HomepageCopyRecord {
  key: string
  stats: CmsHomepageStatReference[]
}
