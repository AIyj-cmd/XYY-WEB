import { describe, expect, it } from 'vitest'

import { newsSitemapLastmod } from '@/lib/news-sitemap-lastmod'

describe('news sitemap lastmod', () => {
  it('uses a valid Directus update timestamp when it follows publication', () => {
    expect(
      newsSitemapLastmod({
        published_at: '2026-10-18T08:00:00.000Z',
        date_updated: '2026-10-20T08:00:00.000Z',
      })
    ).toBe('2026-10-20')
  })

  it.each([
    ['invalid update', { published_at: '2026-10-18T08:00:00.000Z', date_updated: 'not-a-date' }],
    [
      'pre-publication update',
      { published_at: '2026-10-18T08:00:00.000Z', date_updated: '2026-10-17T08:00:00.000Z' },
    ],
  ])('falls back to publication for a %s', (_name, article) => {
    expect(newsSitemapLastmod(article)).toBe('2026-10-18')
  })
})
