import { describe, expect, it } from 'vitest'
import { resolveServiceDisplay } from '@/components/service/service-display'
import { SERVICE_PAGE_CONFIG } from '@/data/service-pages/config'
import type { ServicePageContent } from '@/lib/directus-content-queries'

const source = SERVICE_PAGE_CONFIG['xiefu-yuncang']
const content = source as ServicePageContent
const input = {
  slug: 'xiefu-yuncang',
  locale: 'zh-CN' as const,
  presentation: 'footwear',
  content,
  displayFaqs: source.faqs,
  source: content,
  faqs: source.faqs,
}

describe('service display selection', () => {
  it('applies reviewed Chinese content and preserves empty and custom fields', () => {
    const reviewed = resolveServiceDisplay(input)
    expect(reviewed.editorial?.reviewed).toBe(true)
    expect(reviewed.visibleFaqs).toHaveLength(source.faqs.length + 3)
    expect(reviewed.visibleContent.heroDesc).toContain('服装云仓')
    const custom = { ...content, title: '', description: '', heroDesc: '', features: [] }
    const result = resolveServiceDisplay({ ...input, content: custom, displayFaqs: [] })
    expect(result.editorial?.reviewed).toBe(false)
    expect(result.visibleContent.heroDesc).toBe('')
    expect(result.visibleFaqs).toEqual([])
    expect(result.metadata.title).toBe('')
    expect(result.metadata.description).toBe('')
  })

  it('does not apply Chinese editorial changes to English', () => {
    const result = resolveServiceDisplay({ ...input, locale: 'en' })
    expect(result.editorial).toBeUndefined()
    expect(result.visibleContent.heroDesc).not.toContain('服装云仓')
    expect(result.visibleFaqs).toEqual([])
  })
})
