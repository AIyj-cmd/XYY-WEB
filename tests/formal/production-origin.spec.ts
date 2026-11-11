import { expect, test } from '@playwright/test'
import { getClaimText } from '../../src/lib/claims'

const formalOrigin = 'https://56xyy.com'
const directAppOrigin = process.env.PLAYWRIGHT_FORMAL_APP_ORIGIN

test('formal loopback proxy provides HTTPS health and version paths', async ({ request }) => {
  const health = await request.get('/healthz', { maxRedirects: 0 })
  expect(health.status()).toBe(503)
  await expect(health.json()).resolves.toEqual({
    status: 'degraded',
    dependencies: { cmsContent: 'unreachable', contactStorage: 'unreachable' },
  })

  const version = await request.get('/version', { maxRedirects: 0 })
  expect(version.status()).toBe(503)
  await expect(version.json()).resolves.toEqual({
    status: 'unavailable',
    error: 'release_identity_unavailable',
  })
})

test('formal direct cleartext requests cannot use the proxy route', async ({ playwright }) => {
  expect(directAppOrigin).toBeTruthy()
  const direct = await playwright.request.newContext({ baseURL: directAppOrigin })
  try {
    const get = await direct.get('/healthz', { maxRedirects: 0 })
    expect(get.status()).toBe(308)
    expect(get.headers().location).toBe(`${formalOrigin}/healthz`)

    const head = await direct.head('/version', { maxRedirects: 0 })
    expect(head.status()).toBe(308)
    expect(head.headers().location).toBe(`${formalOrigin}/version`)

    const unsafe = await direct.post('/contact', { maxRedirects: 0 })
    expect(unsafe.status()).toBe(400)
  } finally {
    await direct.dispose()
  }
})

test('formal Guangzhou legacy route redirects once to South China', async ({ request }) => {
  for (const path of ['/guangzhou-xiefu-yuncang', '/guangzhou-xiefu-yuncang/']) {
    for (const method of ['GET', 'HEAD']) {
      const response = await request.fetch(`${path}?source=legacy`, { method, maxRedirects: 0 })
      expect(response.status()).toBe(301)
      expect(response.headers().location).toBe('/huanan-xiefu-yuncang?source=legacy')
    }
  }
})

test('formal-domain build publishes indexable canonical pages', async ({ page }) => {
  const paths = [
    '/',
    '/product',
    '/cases',
    '/about',
    '/contact',
    '/supply-chain-whitepapers/',
    ...Array.from({ length: 14 }, (_, index) => `/supply-chain-whitepapers/${index + 1}/`),
  ]

  for (const path of paths) {
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    expect(response?.headers()['x-robots-tag']).toBeUndefined()
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${formalOrigin}${path}`
    )
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      'content',
      `${formalOrigin}${path}`
    )
  }
})

test('formal discovery files use the production origin without a global crawl block', async ({
  request,
}) => {
  const robots = await request.get('/robots.txt')
  expect(robots.ok()).toBe(true)
  expect(robots.headers()['content-type']).toContain('text/plain')
  const robotsBody = await robots.text()
  expect(robotsBody).toContain(`Sitemap: ${formalOrigin}/sitemap.xml`)
  expect(robotsBody).toMatch(/User-agent: OAI-SearchBot\s+Allow: \//)
  expect(robotsBody).not.toMatch(/User-agent: \*\s+Disallow: \//)

  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.ok()).toBe(true)
  expect(sitemap.headers()['content-type']).toContain('application/xml')
  const sitemapBody = await sitemap.text()
  expect(sitemapBody).toContain(`<loc>${formalOrigin}/product</loc>`)
  expect(sitemapBody).toContain(`<loc>${formalOrigin}/supply-chain-whitepapers/14/</loc>`)
  expect(sitemapBody).not.toContain('127.0.0.1')
  expect(sitemapBody).not.toContain('wz.tomatopia.top')

  const llms = await request.get('/llms.txt')
  expect(llms.ok()).toBe(true)
  expect(llms.headers()['content-type']).toContain('text/plain')
  const llmsBody = await llms.text()
  expect(llmsBody).toContain(`[产品服务](${formalOrigin}/product)`)
  expect(llmsBody).toContain(`直营仓储${getClaimText('warehouseArea', 'llms')}`)
  expect(llmsBody).toContain(`服务${getClaimText('partnerBrands', 'llms')}品牌`)
  expect(llmsBody).toContain(`员工${getClaimText('employeeCount', 'llms')}名`)
  expect(llmsBody).toContain(`管理SKU ${getClaimText('managedSkus', 'llms')}`)
  expect(llmsBody).toContain(`覆盖${getClaimText('coveredCities', 'llms')}城市`)
  expect(llmsBody).not.toContain('127.0.0.1')
  expect(llmsBody).not.toContain('wz.tomatopia.top')
})

test('formal server normalizes www, legacy domains and legacy paths', async ({ request }) => {
  const www = await request.get('/', {
    headers: { host: 'www.56xyy.com', 'x-forwarded-proto': 'https' },
    maxRedirects: 0,
  })
  expect(www.status()).toBe(301)
  expect(www.headers().location).toBe(`${formalOrigin}/`)

  const legacy = await request.get('/product?source=legacy', {
    headers: { host: 'wz.tomatopia.top', 'x-forwarded-proto': 'https' },
    maxRedirects: 0,
  })
  expect(legacy.status()).toBe(301)
  expect(legacy.headers().location).toBe(`${formalOrigin}/product?source=legacy`)

  const legacyPath = await request.get('/index.html?source=old', {
    headers: { host: '56xyy.com', 'x-forwarded-proto': 'https' },
    maxRedirects: 0,
  })
  expect(legacyPath.status()).toBe(301)
  expect(legacyPath.headers().location).toBe('/?source=old')
})

test('formal whitepaper routes preserve query redirects and reject unknown issues', async ({
  request,
}) => {
  const query = await request.get('/supply-chain-whitepapers/14?qa=1', { maxRedirects: 0 })
  expect(query.status()).toBe(301)
  expect(query.headers().location).toBe('/supply-chain-whitepapers/14/?qa=1')

  for (const path of ['/supply-chain-whitepapers/014/', '/supply-chain-whitepapers/15/']) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(404)
  }
})
