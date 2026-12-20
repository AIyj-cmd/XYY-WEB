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
    expect(reviewed.visibleContent.heroDesc).toContain('鞋服云仓')
    expect(reviewed.visibleContent.heroDesc).not.toContain('服装云仓')
    expect(reviewed.metadata.title).toBe('鞋服云仓｜全渠道一盘货与款色码仓配｜新亦源')
    expect(reviewed.metadata.title).not.toContain('电商代发')
    expect(reviewed.metadata.description).toContain('鞋服云仓')
    expect(reviewed.metadata.description).not.toContain('电商订单代发')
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
    expect(result.visibleContent.heroDesc).not.toContain('鞋服云仓')
    expect(result.visibleFaqs).toEqual([])
  })

  it('unifies cross-border and differentiates garment repair Chinese SEO positioning', () => {
    const crossborderSource = SERVICE_PAGE_CONFIG['kuajing-yuncang'] as ServicePageContent
    const crossborder = resolveServiceDisplay({
      slug: 'kuajing-yuncang',
      locale: 'zh-CN',
      presentation: 'crossborder',
      content: crossborderSource,
      displayFaqs: SERVICE_PAGE_CONFIG['kuajing-yuncang'].faqs,
      source: crossborderSource,
      faqs: SERVICE_PAGE_CONFIG['kuajing-yuncang'].faqs,
    })
    expect(crossborder.metadata.title).toBe('跨境云仓｜国内备货、质检与换标包装｜新亦源')
    expect(crossborder.metadata.description).toContain('新亦源跨境云仓')

    const repairSource = SERVICE_PAGE_CONFIG['houzheng-xiufu'] as ServicePageContent
    const repair = resolveServiceDisplay({
      slug: 'houzheng-xiufu',
      locale: 'zh-CN',
      presentation: 'repair',
      content: repairSource,
      displayFaqs: SERVICE_PAGE_CONFIG['houzheng-xiufu'].faqs,
      source: repairSource,
      faqs: SERVICE_PAGE_CONFIG['houzheng-xiufu'].faqs,
    })
    expect(repair.visibleContent.h1).toBe('服装后整与瑕疵修复')
    expect(repair.visibleContent.h1).not.toContain('二次上架')
    expect(repair.metadata.title).toMatch(/^服装后整与瑕疵修复｜9大修复专区，成功率.+｜新亦源$/)
    expect(repair.metadata.description).toContain('服装后整修复与瑕疵翻新')
  })
})
