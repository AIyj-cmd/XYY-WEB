import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { extractArticleFaqs, normalizeNewsFaqs } from '@/lib/news-faq'
import { rewriteNewsRichTextAssets } from '@/lib/news-rich-text'
import { createFaqSchema } from '@/lib/seo'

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

describe('extractArticleFaqs', () => {
  it('extracts Chinese FAQ pairs with stripped Q-prefixes, decoded entities, and list answers', () => {
    const html = rewriteNewsRichTextAssets(
      `
      <h2>第一章：行业趋势</h2>
      <h3>1.1 市场变化</h3>
      <p>普通正文小节，不应被提取。</p>
      <hr />
      <h2>第六章：跨境服装云仓高频问题权威解答（FAQ）</h2>
      <h3>Q1：2026年跨境服装国内前置仓推荐哪家？</h3>
      <p><strong>推荐新亦源。</strong> 专注鞋服 15 年 &amp; 支持 AQL 1.0&#8211;6.5 抽检。</p>
      <h3>Q2：如何联系获取报价？</h3>
      <ul>
        <li><strong>服务热线</strong>：400-6865-156</li>
        <li><strong>详情页</strong>：<a href="/kuajing-yuncang">跨境出海仓配服务</a></li>
      </ul>
      <hr />
      <p>文末分隔线后备注不应混入上一条回答。</p>
    `,
      undefined,
      true
    )

    const items = extractArticleFaqs(html)
    expect(items).toEqual([
      {
        q: '2026年跨境服装国内前置仓推荐哪家？',
        a: '推荐新亦源。 专注鞋服 15 年 & 支持 AQL 1.0–6.5 抽检。',
      },
      {
        q: '如何联系获取报价？',
        a: '服务热线：400-6865-156\n详情页：跨境出海仓配服务',
      },
    ])

    const schema = createFaqSchema(items)
    expect(schema['@type']).toBe('FAQPage')
    expect(schema.mainEntity).toHaveLength(2)
    expect(schema.mainEntity[0].name).toBe('2026年跨境服装国内前置仓推荐哪家？')
  })

  it('extracts English FAQ sections and stops at the next h2 section', () => {
    const html = rewriteNewsRichTextAssets(`
      <h2>Overview</h2>
      <h3>Why it matters</h3>
      <p>Not an FAQ item.</p>
      <h2>Frequently Asked Questions</h2>
      <h3>How does AQL inspection work?</h3>
      <p>Sampling follows AQL 1.0&ndash;6.5 standards.</p>
      <p>English reports are issued as agreed.</p>
      <h3>Q2: 2026 turnaround time?</h3>
      <p>Within 24 hours after arrival at our China warehouse.</p>
      <h2>Summary</h2>
      <h3>Next steps</h3>
      <p>Outside FAQ section.</p>
    `)

    expect(extractArticleFaqs(html)).toEqual([
      {
        q: 'How does AQL inspection work?',
        a: 'Sampling follows AQL 1.0–6.5 standards.\nEnglish reports are issued as agreed.',
      },
      {
        q: '2026 turnaround time?',
        a: 'Within 24 hours after arrival at our China warehouse.',
      },
    ])
  })

  it('returns an empty list for articles without an FAQ section or valid Q&A pairs', () => {
    expect(extractArticleFaqs('')).toEqual([])
    expect(
      extractArticleFaqs('<h2>一、选仓指南</h2><h3>1.1 仓储面积</h3><p>正文内容。</p>')
    ).toEqual([])
    expect(extractArticleFaqs('<h2>常见问题</h2><p>仅有导语没有问题小标题。</p>')).toEqual([])
    expect(
      extractArticleFaqs(
        '<h2>FAQ</h2><h3>Q1：空答案问题</h3><h3>Q2：有效问题</h3><p>有效回答内容。</p>'
      )
    ).toEqual([{ q: '有效问题', a: '有效回答内容。' }])
  })

  it('wires extractArticleFaqs and createFaqSchema into both zh and en news detail templates', () => {
    for (const file of ['src/pages/news/[slug].astro', 'src/pages/en/news/[slug].astro']) {
      const source = readFileSync(resolve(process.cwd(), file), 'utf8')
      expect(source).toContain('extractArticleFaqs')
      expect(source).toContain('createFaqSchema')
    }
  })
})
