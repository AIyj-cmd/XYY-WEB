import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { homeUi } from '@/i18n/home-ui'
import {
  emptyHomepageCopy,
  homepageCopyFallback,
  homepageCopyFromRecord,
  HOMEPAGE_COPY_FIELDS,
} from '@/lib/homepage-copy'
import { __setDirectusRequesterForTests, getHomepageCopy } from '@/lib/directus'
import { HOMEPAGE_COPY_SEED } from '../../scripts/data/homepage-copy-seed.mjs'

const row = { id: 1, status: 'published' as const, ...HOMEPAGE_COPY_SEED }

describe('homepage editable copy', () => {
  beforeEach(() => __setDirectusRequesterForTests(null))
  afterEach(() => __setDirectusRequesterForTests(null))

  it('keeps the reviewed CMS seed exactly aligned with both static locale fallbacks', () => {
    for (const locale of ['zh-CN', 'en'] as const) {
      const copy = homeUi(locale)
      const result = homepageCopyFallback(locale)
      expect(result.hero.titleLines).toEqual(copy.hero.title)
      expect(result.hero.subtitle).toBe(copy.hero.subtitle)
      expect(result.hero.contactLabel).toBe(copy.hero.contact)
      expect(result.hero.servicesLabel).toBe(copy.hero.services)
      expect(result.cta.headingLines).toEqual(copy.faq.cta.heading)
      expect(result.cta.description).toBe(copy.faq.cta.description)
      expect(result.cta.actionLabel).toBe(copy.faq.cta.action)
    }
  })

  it('reads each locale from the published singleton without exposing CMS-controlled routes', async () => {
    __setDirectusRequesterForTests(async (collection, query) => {
      expect(collection).toBe('homepage_content')
      expect(query).toMatchObject({ filter: { status: { _eq: 'published' } } })
      expect(query.fields).toEqual(expect.arrayContaining([...HOMEPAGE_COPY_FIELDS]))
      return row
    })
    await expect(getHomepageCopy('zh-CN', emptyHomepageCopy())).resolves.toMatchObject({
      hero: { contactLabel: '获取仓配方案' },
      cta: { actionLabel: '获取仓配方案' },
    })
    await expect(getHomepageCopy('en', emptyHomepageCopy())).resolves.toMatchObject({
      hero: { contactLabel: 'Discuss your operation' },
      cta: { actionLabel: 'Discuss your operation' },
    })
  })

  it('keeps published null fields empty and never revives static copy', async () => {
    __setDirectusRequesterForTests(async () => ({
      id: 1,
      status: 'published',
      ...Object.fromEntries(HOMEPAGE_COPY_FIELDS.map((field) => [field, null])),
    }))
    await expect(getHomepageCopy('zh-CN', homepageCopyFallback('zh-CN'))).resolves.toEqual(
      emptyHomepageCopy()
    )
  })

  it('keeps a successful empty or non-published singleton empty', async () => {
    for (const record of [null, { ...row, status: 'draft' }, { ...row, status: 'archived' }]) {
      __setDirectusRequesterForTests(async () => record)
      await expect(getHomepageCopy('en', homepageCopyFallback('en'))).resolves.toEqual(
        emptyHomepageCopy()
      )
    }
  })

  it('rejects partial CMS schema reads, untrusted HTML, layout controls, and public figures', async () => {
    __setDirectusRequesterForTests(async () => ({
      id: 1,
      status: 'published',
      zh_hero_title_first: '缺字段',
    }))
    await expect(getHomepageCopy('zh-CN', homepageCopyFallback('zh-CN'))).rejects.toThrow(
      /directus:invalid.*homepage_content/i
    )
    expect(() =>
      homepageCopyFromRecord('zh-CN', { ...row, zh_hero_subtitle: '<b>unsafe</b>' })
    ).toThrow(/invalid_homepage_copy_field/)
    expect(() =>
      homepageCopyFromRecord('zh-CN', { ...row, zh_hero_subtitle: 'first\nsecond' })
    ).toThrow(/invalid_homepage_copy_field/)
    expect(() =>
      homepageCopyFromRecord('zh-CN', { ...row, zh_hero_subtitle: '服务 120 个品牌' })
    ).toThrow(/homepage_copy_claim_number_forbidden/)
  })

  it('allows a non-numeric business term such as B2B while preserving number controls', () => {
    expect(
      homepageCopyFromRecord('zh-CN', { ...row, zh_hero_subtitle: 'B2B 门店仓配协同' }).hero
        .subtitle
    ).toBe('B2B 门店仓配协同')
    expect(
      homepageCopyFromRecord('zh-CN', { ...row, zh_hero_subtitle: 'B2C 与 O2O 协同' }).hero.subtitle
    ).toBe('B2C 与 O2O 协同')
  })

  it('rejects repeated business terms over the field limit and Unicode decimal figures', () => {
    expect(() =>
      homepageCopyFromRecord('zh-CN', { ...row, zh_hero_title_first: 'B2B'.repeat(54) })
    ).toThrow(/invalid_homepage_copy_field/)
    expect(() =>
      homepageCopyFromRecord('zh-CN', { ...row, zh_hero_subtitle: '服务１５０个品牌' })
    ).toThrow(/homepage_copy_claim_number_forbidden/)
  })

  it('matches the CMS no-flag pattern for normal text, controls, numeric variants, and boundaries', () => {
    for (const [value, valid] of [
      ['正常中文文案', true],
      ['Normal English copy', true],
      ['B2B、B2C 与 O2O 协同', true],
      ['文'.repeat(160), true],
      ['文'.repeat(161), false],
      ['A\u0000B', false],
      ['first\nsecond', false],
      ['服务150个品牌', false],
      ['服务１５０个品牌', false],
      ['服务①个品牌', false],
      ['服务⑴个品牌', false],
      ['服务١٥٠个品牌', false],
    ] as const) {
      const read = () => homepageCopyFromRecord('zh-CN', { ...row, zh_hero_title_first: value })
      if (valid) expect(read, JSON.stringify(value)).not.toThrow()
      else expect(read, JSON.stringify(value)).toThrow()
    }
  })

  it('uses a reviewed static fallback only when CMS is unavailable', async () => {
    __setDirectusRequesterForTests(async () => {
      throw new Error('offline')
    })
    await expect(getHomepageCopy('en', homepageCopyFallback('en'))).resolves.toEqual(
      homepageCopyFallback('en')
    )
  })

  it('does not hide authorization failures behind a fallback', async () => {
    __setDirectusRequesterForTests(async () => {
      throw Object.assign(new Error('forbidden'), { status: 403 })
    })
    await expect(getHomepageCopy('en', homepageCopyFallback('en'))).rejects.toThrow(
      /directus:unauthorized.*status=403/i
    )
  })
})
