import { expect, test, type Page } from '@playwright/test'

const origin = `http://127.0.0.1:${process.env.PLAYWRIGHT_PORT ?? '4399'}`
const PUBLIC_HTML_CACHE = 'public, max-age=60, s-maxage=300'
const standardEnglishPaths = [
  '/en',
  '/en/services',
  '/en/apparel-fulfillment',
  '/en/cross-border-fulfillment',
  '/en/south-china-fulfillment',
  '/en/east-china-fulfillment',
  '/en/livestream-fulfillment',
  '/en/returns-inspection',
  '/en/garment-care',
  '/en/retail-distribution',
  '/en/digital-operations',
  '/en/smart-shipping',
  '/en/about',
  '/en/cases',
  '/en/news',
  '/en/supply-chain-whitepapers',
  '/en/contact',
  '/en/privacy',
  '/en/tools/loss-calculator',
  ...['ur', 'maxrieny', 'xingmian', 'meiyi', 'romi-studio', 'inman'].map(
    (slug) => `/en/cases/${slug}`
  ),
]

function compact(value: string) {
  return value.replace(/\s+/g, ' ').trim()
}

async function installRequestGuard(page: Page) {
  const violations: string[] = []
  const staticCacheHeaders = new Map<string, string>()
  page.on('response', (response) => {
    const url = new URL(response.url())
    if (url.origin === origin && /\/_astro\/.*\.(?:js|css)(?:\?|$)/.test(url.pathname)) {
      staticCacheHeaders.set(url.pathname, response.headers()['cache-control'] ?? '')
    }
  })
  await page.route('**/*', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.origin !== origin || !['GET', 'HEAD'].includes(request.method())) {
      violations.push(`${request.method()} ${request.url()}`)
      await route.abort()
      return
    }
    await route.continue()
  })
  return { violations, staticCacheHeaders }
}

function header(response: Awaited<ReturnType<Page['goto']>>, name: string) {
  return response?.headers()[name.toLowerCase()] ?? ''
}

async function setViewport(page: Page, projectName: string) {
  await page.setViewportSize(
    projectName === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  )
}

test.describe('SEO release cache and English pages', () => {
  test('Express cache policy covers anonymous HTML, private requests, and hashed assets', async ({
    page,
  }, testInfo) => {
    await setViewport(page, testInfo.project.name)
    const { violations, staticCacheHeaders } = await installRequestGuard(page)

    const publicResponse = await page.goto('/')
    expect(publicResponse?.status()).toBe(200)
    expect(header(publicResponse, 'cache-control')).toBe(PUBLIC_HTML_CACHE)

    const head = await page.evaluate(async () => {
      const response = await fetch('/', { method: 'HEAD' })
      return { status: response.status, cacheControl: response.headers.get('cache-control') }
    })
    expect(head).toEqual({ status: 200, cacheControl: PUBLIC_HTML_CACHE })

    for (const requestHeaders of [
      { authorization: 'Bearer test-only' },
      { cookie: 'preview=1' },
    ] as Record<string, string>[]) {
      await page.context().setExtraHTTPHeaders(requestHeaders)
      const privateResponse = await page.goto('/')
      expect(header(privateResponse, 'cache-control')).toBe('no-store')
      await page.context().setExtraHTTPHeaders({})
    }

    for (const path of [
      '/?preview=1',
      '/api',
      '/api/seo-cache-probe',
      '/preview',
      '/not-a-real-route',
    ]) {
      const response = await page.goto(path)
      expect(header(response, 'cache-control'), path).toBe('no-store')
    }

    expect([...staticCacheHeaders.values()]).toContain('public, max-age=31536000, immutable')
    expect(violations).toEqual([])
  })

  test('sitemap exposes the complete English route set', async ({ page }, testInfo) => {
    await setViewport(page, testInfo.project.name)
    const { violations } = await installRequestGuard(page)
    const response = await page.goto('/sitemap.xml')
    expect(response?.status()).toBe(200)
    const locations = await page.locator('loc').allTextContents()
    const actual = locations
      .map((location) => new URL(location).pathname)
      .filter((path) => path === '/en' || path.startsWith('/en/'))
      .sort()
    expect(actual).toEqual([...standardEnglishPaths].sort())
    expect(actual).toHaveLength(25)
    expect(violations).toEqual([])
  })

  for (const path of standardEnglishPaths) {
    test(`English SEO contract ${path}`, async ({ page }, testInfo) => {
      await setViewport(page, testInfo.project.name)
      const { violations } = await installRequestGuard(page)
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
      expect(response?.status(), path).toBe(200)

      const title = await page.title()
      const description = await page.locator('meta[name="description"]').getAttribute('content')
      expect(title.length, path).toBeLessThanOrEqual(60)
      if (path === '/en/privacy') {
        expect(description?.length, path).toBeGreaterThan(0)
      } else {
        expect(description?.length, path).toBeGreaterThanOrEqual(70)
      }
      expect(description?.length, path).toBeLessThanOrEqual(160)
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title)
      await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', title)
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
        'content',
        description ?? ''
      )
      await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute(
        'content',
        description ?? ''
      )

      await expect(page.locator('main h1').first()).toBeVisible()
      const h1 = await page.locator('main h1').first().innerText()
      expect(compact(h1), path).not.toBe('')
      expect((await page.locator('main').innerText()).trim().length, path).toBeGreaterThan(80)
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
      if (['/en/digital-operations', '/en/smart-shipping'].includes(path)) {
        await expect(page.locator('link[hreflang]')).toHaveCount(0)
      } else {
        await expect(page.locator('link[hreflang="en"]')).toHaveCount(1)
        await expect(page.locator('link[hreflang="zh-CN"]')).toHaveCount(1)
        await expect(page.locator('link[hreflang="x-default"]')).toHaveCount(1)
      }

      const overflow = await page.evaluate(
        () => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth
      )
      expect(overflow, `${path} @ ${testInfo.project.name}`).toBe(false)
      expect(violations).toEqual([])
    })
  }
})
