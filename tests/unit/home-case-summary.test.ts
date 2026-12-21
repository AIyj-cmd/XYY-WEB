import { describe, expect, it } from 'vitest'

import { summarizeCaseCardText } from '@/lib/home-case-summary'

describe('homepage case card summary', () => {
  it('extracts a single concise Chinese sentence from multi-paragraph CMS case text', () => {
    const longZh = [
      'UR 是中国头部快时尚女装品牌，公开资料记录了其在天猫超级品牌日、年中大促及海外门店发展中的品牌表现。快时尚女装的经营既面向平台店铺和自营渠道。',
      '第二段包含更多项目记录与细节。',
    ].join('\n\n')

    const summary = summarizeCaseCardText(longZh, 'zh-CN')
    expect(summary).toBe(
      'UR 是中国头部快时尚女装品牌，公开资料记录了其在天猫超级品牌日、年中大促及海外门店发展中的品牌表现。'
    )
    expect(summary.length).toBeLessThanOrEqual(60)
  })

  it('trims overly long Chinese first sentences cleanly at clause punctuation', () => {
    const maxrienyZh =
      '深圳玛克茜妮（MAXRIENY）聚焦独立都市女性的职场与社交穿着场景，品牌资料保留了欧洲中世纪宫廷奇幻美学、巴洛克艺术和街拍风格等设计线索，并覆盖高级成衣、Lifestyle 与家居产品线。'

    const summary = summarizeCaseCardText(maxrienyZh, 'zh-CN')
    expect(summary).toBe('深圳玛克茜妮（MAXRIENY）聚焦独立都市女性的职场与社交穿着场景。')
    expect(summary).not.toContain('巴洛克')
    expect(summary.length).toBeLessThanOrEqual(60)
  })

  it('extracts a single concise English sentence from multi-paragraph case text', () => {
    const longEn =
      'UR is a leading Chinese fast-fashion womenswear brand with platform stores, direct channels, retail locations and promotion periods. Second sentence adds extra detail.\n\nSecond paragraph.'

    const summary = summarizeCaseCardText(longEn, 'en')
    expect(summary).toBe(
      'UR is a leading Chinese fast-fashion womenswear brand with platform stores, direct channels, retail locations and promotion periods.'
    )
    expect(summary.length).toBeLessThanOrEqual(140)
  })

  it('returns empty string for blank input and preserves short sentences', () => {
    expect(summarizeCaseCardText('   \n  ', 'zh-CN')).toBe('')
    expect(summarizeCaseCardText('幸棉是国内内衣基础品类的代表性品牌。', 'zh-CN')).toBe(
      '幸棉是国内内衣基础品类的代表性品牌。'
    )
  })
})
