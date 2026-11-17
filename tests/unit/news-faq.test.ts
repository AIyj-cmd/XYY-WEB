import { describe, expect, it } from 'vitest'
import { normalizeNewsFaqs } from '@/lib/news-faq'

describe('news FAQ display', () => {
  it('replaces the known old column name in questions and answers without mutating the source', () => {
    const source = [{ q: '为什么开设行业动态？', a: '行业动态和行业动态栏目。' }]
    expect(normalizeNewsFaqs(source)).toEqual([
      { q: '为什么开设鞋服仓配百科？', a: '鞋服仓配百科和鞋服仓配百科栏目。' },
    ])
    expect(source[0].q).toBe('为什么开设行业动态？')
    expect(normalizeNewsFaqs([])).toEqual([])
  })
})
