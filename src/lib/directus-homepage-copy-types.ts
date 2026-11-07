import type { CmsHomepageStatReference } from './claims/cms'

export interface HomepageContentRecord {
  id: number
  status?: 'published' | 'draft' | 'archived'
  key: string
  stats: CmsHomepageStatReference[]
  zh_hero_title_first?: string | null
  zh_hero_title_second?: string | null
  zh_hero_subtitle?: string | null
  zh_hero_contact_label?: string | null
  zh_hero_services_label?: string | null
  zh_cta_heading_first?: string | null
  zh_cta_heading_second?: string | null
  zh_cta_description?: string | null
  zh_cta_action_label?: string | null
  en_hero_title_first?: string | null
  en_hero_title_second?: string | null
  en_hero_subtitle?: string | null
  en_hero_contact_label?: string | null
  en_hero_services_label?: string | null
  en_cta_heading_first?: string | null
  en_cta_heading_second?: string | null
  en_cta_description?: string | null
  en_cta_action_label?: string | null
}
