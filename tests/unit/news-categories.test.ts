import { describe, expect, it } from 'vitest'
import {
  getNewsCategoryPage,
  getNewsCategoryPageForCategory,
  newsCategoryHref,
} from '@/lib/news-categories'

describe('news category page definitions', () => {
  it('merges the Chinese legacy categories into seller guides', () => {
    for (const category of ['卖家指南', '行业资讯', '物流干货', '政策解读']) {
      expect(newsCategoryHref('zh-CN', category)).toBe('/news/category/seller-guides')
      expect(getNewsCategoryPageForCategory('zh-CN', category)?.counterpartPath).toBeUndefined()
    }
    expect(getNewsCategoryPage('zh-CN', 'industry-news')).toBeUndefined()
    expect(getNewsCategoryPage('en', 'industry-news')?.counterpartPath).toBeUndefined()
    expect(getNewsCategoryPage('en', 'xinyiyuan-news')?.counterpartPath).toBe(
      '/news/category/xinyiyuan-news'
    )
    expect(newsCategoryHref('en', 'policy-updates')).toBe('/en/news?category=policy-updates')
  })
})
