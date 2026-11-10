import { describe, expect, it } from 'vitest'
import {
  getNewsCategoryPage,
  getNewsCategoryPageForCategory,
  newsCategoryHref,
} from '@/lib/news-categories'

describe('news category page definitions', () => {
  it('limits public category pages to the five authorized category routes', () => {
    expect(getNewsCategoryPage('zh-CN', 'xinyiyuan-news')?.path).toBe(
      '/news/category/xinyiyuan-news'
    )
    expect(getNewsCategoryPage('zh-CN', 'industry-news')?.path).toBe('/news/category/industry-news')
    expect(getNewsCategoryPage('zh-CN', 'logistics-guides')?.path).toBe(
      '/news/category/logistics-guides'
    )
    expect(getNewsCategoryPage('en', 'xinyiyuan-news')?.path).toBe(
      '/en/news/category/xinyiyuan-news'
    )
    expect(getNewsCategoryPage('en', 'industry-news')?.path).toBe('/en/news/category/industry-news')
    expect(getNewsCategoryPage('en', 'logistics-guides')).toBeUndefined()
  })

  it('keeps the three empty category filters on their existing parameter routes', () => {
    expect(newsCategoryHref('zh-CN', '政策解读')).toBe(
      '/news?cat=%E6%94%BF%E7%AD%96%E8%A7%A3%E8%AF%BB'
    )
    expect(newsCategoryHref('en', 'policy-updates')).toBe('/en/news?category=policy-updates')
    expect(newsCategoryHref('en', 'logistics-guides')).toBe('/en/news?category=logistics-guides')
  })

  it('maps only reciprocal public categories between the two locales', () => {
    expect(getNewsCategoryPageForCategory('zh-CN', '物流干货')?.counterpartPath).toBeUndefined()
    expect(getNewsCategoryPageForCategory('zh-CN', '行业资讯')?.counterpartPath).toBe(
      '/en/news/category/industry-news'
    )
  })
})
