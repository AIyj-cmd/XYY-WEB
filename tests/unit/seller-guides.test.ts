import { describe, expect, it, vi } from 'vitest'
import { __setDirectusRequesterForTests, getNewsByCategory } from '@/lib/directus'

describe('seller guides', () => {
  it('queries all seller-guide categories together before sorting and pagination', async () => {
    const rows = ['行业资讯', '物流干货', '政策解读', '卖家指南'].map((category, index) => ({
      id: index,
      title: category,
      slug: `guide-${index}`,
      summary: '',
      category,
      published_at: `2026-07-0${index + 1}T00:00:00Z`,
    }))
    const requester = vi.fn(async () => rows)
    __setDirectusRequesterForTests(requester)
    const result = await getNewsByCategory('卖家指南', 3)
    expect(result.map((item) => item.slug)).toEqual(['guide-3', 'guide-2', 'guide-1'])
    expect(result.every((item) => item.category === '卖家指南')).toBe(true)
    expect(requester).toHaveBeenCalledWith(
      'news',
      expect.objectContaining({
        filter: {
          category: { _in: ['卖家指南', '行业资讯', '物流干货', '政策解读'] },
          status: { _eq: 'published' },
          published_at: { _nnull: true },
        },
        limit: -1,
      })
    )
  })
})
