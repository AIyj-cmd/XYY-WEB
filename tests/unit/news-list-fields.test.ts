import { describe, expect, it } from 'vitest'

import { NEWS_LIST_FIELDS } from '@/lib/news-list-fields'

describe('news list fields', () => {
  it('requests the Directus update timestamp used by sitemap lastmod', () => {
    expect(NEWS_LIST_FIELDS).toContain('date_updated')
  })
})
