import { describe, expect, it } from 'vitest'

import { rewriteNewsRichTextAssets } from '@/lib/news-rich-text'

const id = '11111111-1111-4111-8111-111111111111'
const origins = {
  siteOrigin: 'https://56xyy.com',
  directusPublicUrl: 'https://assets.example.test/cms',
}

describe('XYY-20261029-02 independent image dimension contract', () => {
  it('preserves authored width and height attributes for a bare CMS asset URL', () => {
    const html = rewriteNewsRichTextAssets(
      `<img src="https://56xyy.com/assets/${id}.png" width="320" height="180" alt="known">`,
      origins
    )

    expect(html).toContain('width="320" height="180"')
    expect(html).toContain(`variant=news-article-original`)
    expect(html).not.toContain(`variant=news-article-640 640w`)
  })

  it('does not infer original dimensions from transformation query parameters', () => {
    const html = rewriteNewsRichTextAssets(
      `<img src="https://56xyy.com/assets/${id}.png?width=320&height=180" alt="transformed">`,
      origins
    )

    expect(html).not.toContain('width="320" height="180"')
    expect(html).toContain('class="news-body-image news-body-image--unsized"')
  })
})
