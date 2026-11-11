import { describe, expect, it } from 'vitest'
import { chineseEditorial } from '@/components/service/editorial-zh'
import { SERVICE_PAGE_CONFIG } from '@/data/service-pages/config'
import type { ServicePageContent } from '@/lib/directus-content-queries'

describe('Chinese service editorial additions', () => {
  for (const slug of ['xiefu-yuncang', 'zhibo-cangpei']) {
    it(`adds unique questions only to the reviewed ${slug} content`, () => {
      const source = SERVICE_PAGE_CONFIG[slug]
      const content = source as ServicePageContent
      const result = chineseEditorial(slug, content, content, source.faqs, source.faqs)
      expect(result.reviewed).toBe(true)
      expect(result.faqs).toHaveLength(source.faqs.length + (slug === 'xiefu-yuncang' ? 3 : 2))
      expect(new Set(result.faqs.map(({ q }) => q)).size).toBe(result.faqs.length)
      expect(chineseEditorial(slug, content, content, [], source.faqs).faqs).toEqual([])
      const changed = [{ ...source.faqs[0], a: 'CMS 修改' }, ...source.faqs.slice(1)]
      expect(chineseEditorial(slug, content, content, changed, source.faqs).faqs).toEqual(changed)
      expect(
        chineseEditorial(slug, { ...content, contentDesc: '' }, content, source.faqs, source.faqs)
          .reviewed
      ).toBe(false)
      expect(
        chineseEditorial(
          slug,
          { ...content, h1: 'CMS 自定义标题' },
          content,
          source.faqs,
          source.faqs
        )
      ).toMatchObject({ reviewed: false, faqs: source.faqs })
      expect(
        chineseEditorial(
          slug,
          { ...content, features: [{ title: 'CMS 自定义能力', desc: 'CMS 自定义说明' }] },
          content,
          source.faqs,
          source.faqs
        )
      ).toMatchObject({ reviewed: false, faqs: source.faqs })
    })
  }
})
