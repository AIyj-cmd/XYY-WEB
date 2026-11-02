import { describe, expect, it } from 'vitest'

import {
  ENGLISH_SEO_LIMITS,
  englishNewsSeoMetadata,
  englishServiceSeoMetadata,
  serviceSeoMetadata,
} from '@/lib/english-seo'

const brandSuffix = ' | XINYIYUAN Supply Chain'
const newsSlugs = [
  'logistics-tracking-visualization',
  'xinyiyuan-15-years-growth',
  'cloud-warehouse-20q',
  'xyy-2027-strategy',
  'xinyiyuan-2026-qimingxing-graduation',
  'xinyiyuan-dongguan-yungu-mid-autumn',
  'xinyiyuan-2026-guangdong-fashion-week',
  'xinyiyuan-2026-chwe-shenzhen-expo',
  'xinyiyuan-zhaoqing-team-building-2026',
  'xinyiyuan-2026-cadre-training',
  'xinyiyuan-2026-logistics-forum',
  '2026-rising-stars-launch',
  'xingtai-warehouse-opening',
  'school-and-enterprise',
  'morning-star-phase-2',
]

describe('English SEO metadata', () => {
  it('uses reviewed, bounded metadata for all 15 published English news slugs', () => {
    for (const slug of newsSlugs) {
      const metadata = englishNewsSeoMetadata({
        slug,
        title: 'A deliberately long CMS article title that must not control reviewed page metadata',
        summary: 'A deliberately long CMS summary that must not control reviewed page metadata.',
      })
      expect(metadata.title.length + brandSuffix.length).toBeLessThanOrEqual(
        ENGLISH_SEO_LIMITS.maxFullTitle
      )
      expect(metadata.description.length).toBeGreaterThanOrEqual(ENGLISH_SEO_LIMITS.minDescription)
      expect(metadata.description.length).toBeLessThanOrEqual(ENGLISH_SEO_LIMITS.maxDescription)
    }
  })

  it('keeps future CMS entries bounded without changing their rendered title or body', () => {
    const metadata = englishNewsSeoMetadata({
      slug: 'future-entry',
      title: 'A future article title with many words about a specialised operational subject',
      summary:
        'A future article summary explains a specific operational subject in enough detail to form a useful search description without inventing a claim.',
    })
    expect(metadata.title.length + brandSuffix.length).toBeLessThanOrEqual(
      ENGLISH_SEO_LIMITS.maxFullTitle
    )
    expect(metadata.description.length).toBeLessThanOrEqual(ENGLISH_SEO_LIMITS.maxDescription)
  })

  it('uses concise, reviewed service metadata without changing the visible service source', () => {
    for (const slug of [
      'xiefu-yuncang',
      'kuajing-yuncang',
      'huanan-xiefu-yuncang',
      'huadong-xiefu-yuncang',
      'zhibo-cangpei',
      'tuihuo-zhijian',
      'houzheng-xiufu',
      'b2b-mendian-cangpei',
      'yundao-zhineng-jijian',
      'digital-operations',
    ]) {
      const metadata = englishServiceSeoMetadata(slug, {
        title: 'Visible service title remains independent from its metadata.',
        summary: 'Visible service source text remains independent from its metadata.',
      })
      expect(metadata.title.length + brandSuffix.length).toBeLessThanOrEqual(
        ENGLISH_SEO_LIMITS.maxFullTitle
      )
      expect(metadata.description.length).toBeGreaterThanOrEqual(ENGLISH_SEO_LIMITS.minDescription)
      expect(metadata.description.length).toBeLessThanOrEqual(ENGLISH_SEO_LIMITS.maxDescription)
    }
    expect(
      englishServiceSeoMetadata('zhibo-cangpei', {
        title: 'Visible service title',
        summary: 'Visible service source text remains independent from its metadata.',
      }).description
    ).toContain('fulfilment timing follows the agreed contract')
  })

  it('uses the reviewed branch only for English service metadata', () => {
    const source = { title: '中文可见标题', description: '中文可见描述' }
    expect(serviceSeoMetadata('zh-CN', 'zhibo-cangpei', source)).toEqual(source)
    expect(serviceSeoMetadata('en', 'zhibo-cangpei', source)).not.toEqual(source)
  })
})
