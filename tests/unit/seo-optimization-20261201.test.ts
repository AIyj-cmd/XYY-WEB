import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import {
  newsPagePath,
  parseNewsPageParam,
  sliceNewsPage,
  summarizeMetaDescription,
  totalNewsPages,
} from '../../src/lib/news-pagination'
import { caseCardImage, caseImage } from '../../src/lib/site-images'
import { scheduleRecorder } from '../../src/scripts/recorder-loader'

function readRepo(relativePath: string) {
  return readFileSync(resolve(process.cwd(), relativePath), 'utf8')
}

function interactionRecorderFixture() {
  const windowEvents = new EventTarget()
  const documentEvents = new EventTarget()
  const idleTasks = new Map<number, () => void>()
  const timers = new Map<number, { delay: number; callback: () => void }>()
  const scripts: Array<
    EventTarget & {
      src: string
      defer: boolean
      fetchPriority?: string
      dataset: Record<string, string>
    }
  > = []
  let sequence = 0
  const host = {
    addEventListener: windowEvents.addEventListener.bind(windowEvents),
    removeEventListener: windowEvents.removeEventListener.bind(windowEvents),
    setTimeout: vi.fn((callback: () => void, delay = 0) => {
      timers.set(++sequence, { delay, callback })
      return sequence
    }),
    clearTimeout: vi.fn((id: number) => timers.delete(id)),
    requestIdleCallback: vi.fn((callback: () => void) => {
      idleTasks.set(++sequence, callback)
      return sequence
    }),
    cancelIdleCallback: vi.fn((id: number) => idleTasks.delete(id)),
  }
  const doc = {
    readyState: 'loading',
    addEventListener: documentEvents.addEventListener.bind(documentEvents),
    removeEventListener: documentEvents.removeEventListener.bind(documentEvents),
    querySelector: vi.fn(() => scripts[0] ?? null),
    createElement: vi.fn(() =>
      Object.assign(new EventTarget(), { src: '', defer: false, dataset: {} })
    ),
    head: { append: vi.fn((script: (typeof scripts)[number]) => scripts.push(script)) },
  }
  return {
    host,
    doc,
    scripts,
    idleTasks,
    timers,
    load: () => windowEvents.dispatchEvent(new Event('load')),
    interact: (type = 'pointerdown') => windowEvents.dispatchEvent(new Event(type)),
    hide: (persisted = true) =>
      windowEvents.dispatchEvent(Object.assign(new Event('pagehide'), { persisted })),
    show: () =>
      windowEvents.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true })),
    runIdle: () => {
      for (const [id, fn] of idleTasks) {
        idleTasks.delete(id)
        fn()
      }
    },
    runTimers: () => {
      for (const [id, entry] of timers) {
        timers.delete(id)
        entry.callback()
      }
    },
  }
}

describe('news pagination helpers', () => {
  it('parses strictly positive canonical page numbers', () => {
    expect(parseNewsPageParam('1')).toBe(1)
    expect(parseNewsPageParam('7')).toBe(7)
    for (const invalid of [undefined, '', '0', '01', '-2', '1.5', 'abc']) {
      expect(parseNewsPageParam(invalid)).toBeNull()
    }
  })

  it('builds canonical pagination paths and slices articles safely', () => {
    expect(newsPagePath('/news', 1)).toBe('/news')
    expect(newsPagePath('/news', 2)).toBe('/news/page/2')
    expect(totalNewsPages(66)).toBe(7)

    const sample = Array.from({ length: 23 }, (_, idx) => idx + 1)
    expect(sliceNewsPage(sample, 2)).toMatchObject({
      items: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
      currentPage: 2,
      totalPages: 3,
      totalCount: 23,
      valid: true,
    })
    expect(sliceNewsPage(sample, 4).valid).toBe(false)
    expect(sliceNewsPage([], 1).valid).toBe(false)
  })

  it('summarizes overly long Chinese article summaries within the meta description budget', () => {
    const shortText = '鞋服云仓退货质检与全渠道履约实践分享。'
    expect(summarizeMetaDescription(shortText)).toBe(shortText)

    const longText =
      '面对直播大促带来的波峰订单与高退货率，服装品牌需要通过科学的库位规划、智能波次拣选、质检分级与二次整理返仓流程降低履约损耗，提升库存周转效率与门店补货协同能力。'
    const summary = summarizeMetaDescription(longText, 80)
    expect(summary.length).toBeLessThanOrEqual(80)
    expect(summary.endsWith('。') || summary.endsWith('，')).toBe(true)
  })
})

describe('deferred recorder loading and mobile case image sizing', () => {
  it('waits for first user interaction or fallback timer when deferUntilInteraction is enabled', () => {
    const f = interactionRecorderFixture()
    scheduleRecorder({
      window: f.host as never,
      document: f.doc as never,
      deferUntilInteraction: true,
      interactionFallbackMs: 8000,
    })
    f.load()
    expect(f.host.requestIdleCallback).not.toHaveBeenCalled()
    expect([...f.timers.values()][0]?.delay).toBe(8000)

    f.interact('pointerdown')
    expect(f.timers.size).toBe(0)
    expect(f.host.requestIdleCallback).toHaveBeenCalledOnce()
    f.runIdle()
    expect(f.scripts).toHaveLength(1)
    expect(f.scripts[0]).toMatchObject({
      src: 'https://8.138.148.179/recorder.js',
      defer: true,
      fetchPriority: 'low',
    })
  })

  it('falls back after timeout and re-arms cleanly across bfcache transitions', () => {
    const f = interactionRecorderFixture()
    scheduleRecorder({
      window: f.host as never,
      document: f.doc as never,
      deferUntilInteraction: true,
      interactionFallbackMs: 8000,
    })
    f.load()
    f.hide(true)
    expect(f.timers.size).toBe(0)
    f.interact('scroll')
    expect(f.host.requestIdleCallback).not.toHaveBeenCalled()

    f.show()
    expect(f.timers.size).toBe(1)
    f.runTimers()
    expect(f.host.requestIdleCallback).toHaveBeenCalledOnce()
    f.runIdle()
    expect(f.scripts).toHaveLength(1)
  })

  it('serves mobile viewport sizes for CaseCard without changing HomeCases caseImage', () => {
    const cardImg = caseCardImage('/images/cases/ur.webp')
    const homeImg = caseImage('/images/cases/ur.webp')
    expect(cardImg.sizes).toContain('(max-width: 767px) calc(100vw - 2rem)')
    expect(cardImg.sizes).not.toContain('816px')
    expect(homeImg.sizes).toContain('816px')
  })

  it('wires low-priority analytics, thumbnail dimensions, and contextual case links in templates', () => {
    const layout = readRepo('src/layouts/Layout.astro')
    expect(layout).toContain('fetchpriority="low"')
    expect(layout).toContain('scheduleRecorder({ deferUntilInteraction: true })')

    const newsIntro = readRepo('src/components/news/NewsLandingIntro.astro')
    expect(newsIntro).toContain('width="64"')
    expect(newsIntro).toContain('height="64"')

    expect(readRepo('src/components/service/redesign/B2BEditorial.astro')).toContain('/cases/meiyi')
    expect(readRepo('src/components/service/redesign/SouthEditorial.astro')).toContain(
      '/cases/meiyi'
    )
    expect(readRepo('src/components/service/redesign/EastEditorial.astro')).toContain(
      '/cases/maxrieny'
    )
    expect(readRepo('src/pages/wuliu-shuzihua.astro')).toContain('/cases/maxrieny')
    expect(readRepo('src/pages/en/digital-operations.astro')).toContain('/en/cases/maxrieny')
  })
})
