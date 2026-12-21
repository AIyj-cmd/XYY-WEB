import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { createTimeoutSignal } from '../../src/scripts/lib/timeout-signal'

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')

describe('Safari and WeChat WebView compatibility guards', () => {
  it('uses native AbortSignal.timeout when available and falls back to AbortController otherwise', () => {
    const native = createTimeoutSignal(15_000)
    expect(native.signal.aborted).toBe(false)
    native.clear()

    vi.useFakeTimers()
    try {
      const legacyCtor = { timeout: undefined } as unknown as typeof AbortSignal
      const fallback = createTimeoutSignal(500, legacyCtor)
      expect(fallback.signal.aborted).toBe(false)
      vi.advanceTimersByTime(500)
      expect(fallback.signal.aborted).toBe(true)
      fallback.clear()
    } finally {
      vi.useRealTimers()
    }
  })

  it('adds webkit/x5 inline attributes to all video components', () => {
    for (const file of [
      'src/components/about/AboutHeroMedia.astro',
      'src/components/service/ServiceLandingHero.astro',
      'src/components/product/ProductVideoSequence.astro',
      'src/components/service/footwear/FootwearPanorama.astro',
    ]) {
      const source = read(file)
      expect(source, file).toContain('playsinline')
      expect(source, file).toContain('INLINE_VIDEO_ATTRS')
    }
    expect(read('src/components/product/ProductVideoSequence.astro')).toContain("loading: 'lazy'")
  })

  it('pairs 100vh hero heights with 100svh progressive enhancement', () => {
    for (const file of [
      'src/styles/home-hero/layout-content.css',
      'src/styles/cases-overview-base.css',
      'src/styles/news.css',
      'src/styles/publications-hero.css',
      'src/styles/home-core-solutions/base.css',
    ]) {
      const css = read(file)
      expect(css, file).toContain('100vh')
      expect(css, file).toContain('100svh')
    }
  })

  it('feature-detects Popover API before calling showPopover or :popover-open', () => {
    const gallery = read('src/scripts/about/gallery-preview.ts')
    expect(gallery).toContain("Object.hasOwn(HTMLElement.prototype, 'popover')")
    expect(gallery).toContain('supportsPopover')
    const fallback = read('src/scripts/popover-fallback.ts')
    expect(fallback).toContain('HTMLElement.prototype')
    expect(fallback).toContain("Object.hasOwn(elementProto, 'popover')")
  })
})
