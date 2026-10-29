import { describe, expect, it } from 'vitest'
import { parseCmsImageVariant } from '@/lib/directus-assets'

describe('Directus asset variants', () => {
  it('accepts no query or one known variant and rejects all other query shapes', () => {
    expect(parseCmsImageVariant(new URLSearchParams())).toBeUndefined()
    expect(parseCmsImageVariant(new URLSearchParams('variant=news-article-960'))).toBe(
      'news-article-960'
    )
    for (const value of [
      'variant=width-360',
      'width=360',
      'variant=news-card-480&quality=1',
      'variant=news-card-480&variant=news-card-480',
    ])
      expect(parseCmsImageVariant(new URLSearchParams(value))).toBeNull()
  })
})
