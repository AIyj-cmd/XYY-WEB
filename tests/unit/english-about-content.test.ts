import { describe, expect, it, vi } from 'vitest'

import { ABOUT_FAQS, ABOUT_HISTORY } from '@/data/about'
import { HONORS, WAREHOUSES } from '@/lib/brand'
import { translateAboutWarehouses } from '@/i18n/about-catalog'
import { englishClaim } from '@/i18n/claims'
import { CLAIM_TEXT } from '@/lib/claims'
import {
  ABOUT_CONTENT_FALLBACK,
  translateAboutFaqs,
  translateAboutHistory,
  translateAboutHonors,
  translateAboutOverview,
} from '@/i18n/about-content'

describe('English About source adaptation', () => {
  it('translates the reviewed current overview and tolerates whitespace without accepting changed content', () => {
    const source = `广州新亦源供应链管理有限公司（简称新亦源）是一家成立于2011年的供应链管理服务企业，总部位于广州市黄埔区，新亦源专注于服饰，公司以鞋服行业为核心业务领域，业务包括鞋服质检、鞋服仓储配送和面向零售门店的寄件平台“运到”，仓网按中心仓、区域仓、产地仓分级配置。主营业务涵盖供应链管理、物联网技术研发、智能仓储及全国配送。目前合作品牌${CLAIM_TEXT.partnerBrands}、服务门店${CLAIM_TEXT.servedStores}、覆盖${CLAIM_TEXT.coveredCities}城市、管理SKU ${CLAIM_TEXT.managedSkus}。`
    const translated = translateAboutOverview(source)
    expect(translated).toContain(
      'founded in 2011 and is headquartered in Huangpu District, Guangzhou'
    )
    expect(translated).toContain(
      'provides supply chain management services and specialises in quality inspection'
    )
    expect(translated).toContain('Yundao, a shipping platform for retail stores')
    expect(translated).toContain('central, regional and origin warehouses')
    expect(translated).toContain(
      `${englishClaim('partnerBrands', 'about')} brands, serves ${englishClaim('servedStores', 'about')} stores, covers ${englishClaim('coveredCities', 'about')} cities and manages ${englishClaim('managedSkus', 'about')}`
    )
    expect(translateAboutOverview(` \n${source.replace('。主营业务', '。\n主营业务')} `)).toBe(
      translated
    )
    expect(translateAboutOverview(source.replace('黄埔区', '天河区'))).toBe('')
    expect(translateAboutOverview('')).toBe('')
    expect(translateAboutOverview(' \n ')).toBe('')
    expect(translateAboutOverview('未知来源')).toBe('')
    expect(translateAboutOverview(`\n${ABOUT_CONTENT_FALLBACK.overview} `)).toBe(
      translateAboutOverview(ABOUT_CONTENT_FALLBACK.overview)
    )
  })

  it('translates each reviewed record while retaining the original media and stable grouping fields', () => {
    const honors = HONORS.map((title, index) => ({ title, image: `/about/honor/${index + 1}.jpg` }))
    const history = translateAboutHistory(ABOUT_HISTORY.map((item) => ({ ...item })))
    const warehouses = translateAboutWarehouses(WAREHOUSES.map((item) => ({ ...item })))
    const faqs = translateAboutFaqs(ABOUT_FAQS.map((item) => ({ ...item })))

    expect(translateAboutOverview(ABOUT_CONTENT_FALLBACK.overview)).toBe(
      'XINYIYUAN Supply Chain is an apparel supply-chain company based in Guangzhou, China. It provides warehousing, quality inspection, order fulfilment and returns operations for apparel brands, with smart-shipping coordination for adjacent consumer categories.'
    )
    expect(history).toHaveLength(ABOUT_HISTORY.length)
    expect(translateAboutHonors(honors)).toHaveLength(HONORS.length)
    expect(warehouses).toHaveLength(WAREHOUSES.length)
    expect(warehouses.find(({ id }) => id === 3)?.address).toBe('Address not published')
    expect(warehouses.find(({ id }) => id === 7)).toMatchObject({
      name: 'Yungu Warehouse',
      city: 'Dongguan',
      address: '5 Gongye 2nd Cross Road, Changping Town, Dongguan',
    })
    expect(faqs).toHaveLength(ABOUT_FAQS.length)
  })

  it('omits stale source content and does not substitute generic English placeholders', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    expect(translateAboutHistory([{ ...ABOUT_HISTORY[0], text: 'Changed by CMS' }])).toEqual([])
    expect(translateAboutWarehouses([{ ...WAREHOUSES[0], address: 'Changed by CMS' }])).toEqual([])
    expect(translateAboutFaqs([{ ...ABOUT_FAQS[0], a: 'Changed by CMS' }])).toEqual([])
    expect(warn).toHaveBeenCalledWith('[i18n:about] omitted history: history-team-founded')
    expect(warn).toHaveBeenCalledWith('[i18n:about] omitted warehouse: 1')
    expect(warn).toHaveBeenCalledWith('[i18n:about] omitted faq: unknown')
    warn.mockRestore()
  })
})
