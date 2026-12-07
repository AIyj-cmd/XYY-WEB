import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

import { ENGLISH_SEO_LIMITS, englishServiceSeoMetadata } from '@/lib/english-seo'
import { EAST_ENGLISH_CONTENT } from '@/i18n/service-translations-east'
import { CANONICAL_SERVICE_ANCHORS, resolveNewsServiceLinks } from '@/lib/news-service-links'
import { createSecurityHeaders } from '../../server/request-policy.mjs'

describe('XYY-20261207-05 GSC SEO optimizations', () => {
  it('places East China Warehouse first in /en/east-china-fulfillment SEO title within limits', () => {
    const brandSuffix = ' | XINYIYUAN Supply Chain'
    const meta = englishServiceSeoMetadata('huadong-xiefu-yuncang', { title: '' })
    expect(meta.title.startsWith('East China Warehouse')).toBe(true)
    expect(meta.title).toContain('Fulfillment')
    expect(meta.title.length + brandSuffix.length).toBeLessThanOrEqual(
      ENGLISH_SEO_LIMITS.maxFullTitle
    )
    expect(meta.description.length).toBeGreaterThanOrEqual(ENGLISH_SEO_LIMITS.minDescription)
    expect(meta.description.length).toBeLessThanOrEqual(ENGLISH_SEO_LIMITS.maxDescription)
    expect(EAST_ENGLISH_CONTENT.title).toBe(meta.title)
    expect(EAST_ENGLISH_CONTENT.h1.toLowerCase()).toContain('east china warehouse')
    expect(EAST_ENGLISH_CONTENT.heroDesc.toLowerCase()).toContain('east china warehouses')
  })

  it('assigns strictly unique canonical anchor text per target page in both locales', () => {
    for (const locale of ['zh-CN', 'en'] as const) {
      const anchors = Object.values(CANONICAL_SERVICE_ANCHORS[locale])
      expect(new Set(anchors).size).toBe(anchors.length)
    }
  })

  it('fans high-impression Chinese news topics into matching service pages and calculator', () => {
    const douyin = resolveNewsServiceLinks(
      { slug: 'douyin-dianshang-cangku-fahuo-jiejue-fangan', title: '抖音电商仓库发货解决方案' },
      'zh-CN'
    )
    expect(douyin[0]).toMatchObject({ href: '/zhibo-cangpei', anchor: '直播电商仓配' })

    const grades = resolveNewsServiceLinks(
      { slug: 'clothing-quality-grades-and-destinations', title: '服装退货质检分级与去向' },
      'zh-CN'
    )
    expect(
      grades.some((item) => item.href === '/tuihuo-zhijian' && item.anchor === '服装退货质检')
    ).toBe(true)

    const repair = resolveNewsServiceLinks(
      { slug: 'returns-refurbishment-resale-value', title: '退货翻新修复二次销售价值' },
      'zh-CN'
    )
    expect(
      repair.some((item) => item.href === '/houzheng-xiufu' && item.anchor === '服装瑕疵修复')
    ).toBe(true)

    const cost = resolveNewsServiceLinks(
      { slug: 'fuzhuang-cangchu-jiangben', title: '服装仓储降本方案' },
      'zh-CN'
    )
    expect(
      cost.some(
        (item) => item.href === '/tools/loss-calculator' && item.anchor === '鞋服仓配损耗测算'
      )
    ).toBe(true)

    const crossborder = resolveNewsServiceLinks(
      { slug: 'cross-border-returns-processing', title: '跨境退货处理流程' },
      'zh-CN'
    )
    expect(
      crossborder.some(
        (item) => item.href === '/kuajing-yuncang' && item.anchor === '跨境出海仓配服务'
      )
    ).toBe(true)
  })

  it('fans English insights and service pages into East China warehouse and loss calculator', () => {
    const eastInsight = resolveNewsServiceLinks(
      {
        slug: '2026-rising-stars-launch',
        title: '2026 Morning Star Programme Launch',
        summary: 'Launched across Guangzhou, Shanghai and Hefei.',
      },
      'en'
    )
    expect(eastInsight[0]).toMatchObject({
      href: '/en/east-china-fulfillment',
      anchor: 'East China warehouse',
    })

    const eastLinkSources = [
      'src/i18n/footwear-story.ts',
      'src/components/service/redesign/B2BEditorial.astro',
      'src/components/service/redesign/SouthEditorial.astro',
    ]
    for (const file of eastLinkSources) {
      expect(readFileSync(file, 'utf8')).toContain('East China warehouse')
    }

    const calculatorLinkSources = [
      'src/components/service/footwear/FootwearEditorial.astro',
      'src/components/service/redesign/EastEditorial.astro',
      'src/components/service/redesign/LiveReturns.astro',
      'src/components/service/redesign/ReturnInspectionFollowup.astro',
    ]
    for (const file of calculatorLinkSources) {
      const content = readFileSync(file, 'utf8')
      expect(content).toContain('/tools/loss-calculator')
      expect(content).toContain('/en/tools/loss-calculator')
    }
  })

  it('sets X-Robots-Tag noindex, follow for whitepaper PDFs in production without affecting HTML pages', () => {
    const prodConfig = {
      formalHost: '56xyy.com',
      formalOrigin: 'https://56xyy.com',
      isProductionDomain: true,
      publicSiteOrigin: 'https://56xyy.com',
    }
    const pdfHeaders = new Map<string, string>()
    createSecurityHeaders(prodConfig)(
      { hostname: '56xyy.com', path: '/senlinqikan/pdf/13.pdf' },
      { setHeader: (name: string, value: string) => pdfHeaders.set(name, value) },
      vi.fn()
    )
    expect(pdfHeaders.get('X-Robots-Tag')).toBe('noindex, follow')

    const htmlHeaders = new Map<string, string>()
    createSecurityHeaders(prodConfig)(
      { hostname: '56xyy.com', path: '/supply-chain-whitepapers/13/' },
      { setHeader: (name: string, value: string) => htmlHeaders.set(name, value) },
      vi.fn()
    )
    expect(htmlHeaders.has('X-Robots-Tag')).toBe(false)

    const previewHeaders = new Map<string, string>()
    createSecurityHeaders({ ...prodConfig, isProductionDomain: false })(
      { hostname: '127.0.0.1', path: '/senlinqikan/pdf/13.pdf' },
      { setHeader: (name: string, value: string) => previewHeaders.set(name, value) },
      vi.fn()
    )
    expect(previewHeaders.get('X-Robots-Tag')).toBe('noindex, nofollow')
  })
})
