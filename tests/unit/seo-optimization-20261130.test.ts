import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import { GET as getRobots } from '@/pages/robots.txt'

describe('SEO audit remediation contracts (XYY-20261130-01)', () => {
  it('blocks Directus reverse-proxy paths in robots.txt while keeping public assets allowed', async () => {
    const response = await getRobots({} as Parameters<typeof getRobots>[0])
    const body = await response.text()

    expect(body).toContain('Allow: /')
    expect(body).toContain('Allow: /api/cms-assets/')
    expect(body).toContain('Sitemap:')
    for (const blocked of [
      '/auth/',
      '/graphql',
      '/items/',
      '/files/',
      '/assets/',
      '/users/',
      '/flows/',
      '/collections/',
      '/fields/',
      '/schema/',
      '/server/',
      '/settings/',
    ]) {
      expect(body).toContain(`Disallow: ${blocked}`)
    }
  })

  it('keeps footer column labels and WeChat QR modal title free of heading tags and clean social URLs', () => {
    const footer = readFileSync(resolve(process.cwd(), 'src/components/Footer.astro'), 'utf8')
    const social = readFileSync(
      resolve(process.cwd(), 'src/components/FooterSocialLinks.astro'),
      'utf8'
    )

    expect(footer).not.toMatch(/<h[1-6]\b/i)
    expect(social).not.toMatch(/<h[1-6]\b/i)
    expect(social).not.toContain('xsec_token=')
    expect(social).toContain('https://www.xiaohongshu.com/user/profile/6182ae3e0000000021028953')
  })

  it('prevents duplicate /en and /en/apparel-fulfillment titles and keeps key titles concise', () => {
    const enHome = readFileSync(resolve(process.cwd(), 'src/pages/en/index.astro'), 'utf8')
    const digital = readFileSync(resolve(process.cwd(), 'src/pages/wuliu-shuzihua.astro'), 'utf8')
    const enContact = readFileSync(resolve(process.cwd(), 'src/pages/en/contact.astro'), 'utf8')

    expect(enHome).toContain('title="Apparel Supply Chain in China"')
    expect(digital).toContain('title="OTD物流数字化中台｜订单库存与履约协同｜新亦源"')
    expect(enContact).toContain('title="Contact Apparel Fulfilment Team"')
  })
})
