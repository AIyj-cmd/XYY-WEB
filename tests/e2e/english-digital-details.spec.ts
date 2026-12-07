import { expect, test } from '@playwright/test'

test.use({ channel: 'chrome', locale: 'zh-CN' })
const routes = [
  {
    en: '/en/digital-operations',
    zh: '/wuliu-shuzihua',
    anchor: 'svc-logistics-cloud',
    h1: 'Orders, inventory',
  },
  {
    en: '/en/smart-shipping',
    zh: '/yundao-zhineng-jijian',
    anchor: 'dp-yundao-platform',
    h1: 'Store shipping',
  },
] as const

test('home 03 and 04 enter their English details by actual clicks', async ({ page }) => {
  for (const [index, route] of routes.entries()) {
    await page.goto('/en', { waitUntil: 'domcontentloaded' })
    const section = page.locator(index === 0 ? '#svc-logistics-cloud' : '#dp-yundao-platform')
    await expect(section.locator('.svc-num-badge > span')).toHaveText(`0${index + 3}`)
    const link = section.locator('a.svc-link')
    await expect(link).toHaveAttribute('href', route.en)
    await link.click()
    await expect(page).toHaveURL(new RegExp(`${route.en}$`))
    await expect(page.locator('h1')).toContainText(route.h1)
  }
})

test('SSR, SEO, schemas and discovery expose both complete English pages', async ({
  page,
  request,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Shared SSR checks run once')
  const origin = testInfo.project.use.baseURL!
  for (const route of routes) {
    const response = await request.get(route.en)
    expect(response.status()).toBe(200)
    expect(await response.text()).toContain(route.h1)
    await page.goto(route.en, { waitUntil: 'domcontentloaded' })
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page).toHaveTitle(/\S+ \| XINYIYUAN Supply Chain/)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S+/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', origin + route.en)
    await expect(page.locator('link[hreflang]')).toHaveCount(0)
    const schemas = (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    ).map((value) => JSON.parse(value))
    expect(schemas.find((value) => value['@type'] === 'Service')).toMatchObject({
      url: origin + route.en,
    })
    expect(
      schemas.find((value) => value['@type'] === 'BreadcrumbList').itemListElement.at(-1).item
    ).toBe(origin + route.en)
    expect(await page.locator('main').innerText()).not.toMatch(/[\u3400-\u9fff]/)
    const attributes = await page
      .locator('main [aria-label], main img[alt]')
      .evaluateAll((elements) =>
        elements.flatMap((element) => [
          element.getAttribute('aria-label'),
          element.getAttribute('alt'),
        ])
      )
    expect(attributes.join(' ')).not.toMatch(/[\u3400-\u9fff]/)
    const contactLink = page.locator(
      `main a[href="/en/contact?from=${encodeURIComponent(route.en)}&entry=hero#contact-form"]`
    )
    await expect(contactLink).toBeVisible()
    if (route.en.endsWith('smart-shipping')) {
      await expect(page.locator('.yd-flow li')).toHaveCount(6)
      await expect(page.locator('.yd-scenarios article')).toHaveCount(3)
      await expect(page.locator('.service-faq__list > div')).toHaveCount(5)
      const faq = schemas.find((value) => value['@type'] === 'FAQPage')
      expect(faq.mainEntity).toHaveLength(5)
      for (const item of faq.mainEntity) {
        await expect(page.locator('.service-faq')).toContainText(item.name)
        await expect(page.locator('.service-faq')).toContainText(item.acceptedAnswer.text)
      }
      expect(await page.locator('main').innerText()).not.toMatch(/\b11\b|50%/)
    } else {
      await expect(page.locator('.digital-module')).toHaveCount(6)
      await expect(page.locator('.digital-chain li')).toHaveCount(3)
    }
  }
  for (const path of ['/sitemap.xml', '/llms.txt']) {
    const response = await request.get(path)
    expect(response.status()).toBe(200)
    const text = await response.text()
    for (const route of routes) {
      expect(text).toContain(origin + route.en)
      if (path === '/sitemap.xml') expect(text).not.toContain(origin + route.zh)
    }
  }
  expect((await request.get('/en/not-a-real-page', { maxRedirects: 0 })).status()).toBe(404)
})

test('language switches lead to Chinese successor anchors', async ({ page }) => {
  for (const route of routes) {
    await page.goto(route.en, { waitUntil: 'domcontentloaded' })
    await expect(page.locator('.site-header a[href="/en/services"]:visible')).toHaveAttribute(
      'aria-current',
      'page'
    )
    await page.locator('#site-language-switch').click()
    await expect(page).toHaveURL(new RegExp(`/#${route.anchor}$`))
    await expect(page.locator(`#${route.anchor}`)).toHaveCount(1)
  }
})

test('retired Chinese routes redirect directly with query before the successor fragment', async ({
  request,
  page,
}) => {
  for (const route of routes) {
    for (const suffix of ['', '/']) {
      for (const method of ['GET', 'HEAD'] as const) {
        for (const query of ['', '?campaign=retired&source=seo']) {
          const response = await request.fetch(`${route.zh}${suffix}${query}`, {
            method,
            maxRedirects: 0,
          })
          expect(response.status(), `${method} ${route.zh}${suffix}${query}`).toBe(301)
          expect(response.headers().location).toBe(`/${query}#${route.anchor}`)
        }
      }
    }
    await page.goto(`${route.zh}?campaign=retired`)
    await expect(page).toHaveURL(new RegExp(`/?\\?campaign=retired#${route.anchor}$`))
    await expect(page.locator(`#${route.anchor}`)).toHaveCount(1)
  }
})
