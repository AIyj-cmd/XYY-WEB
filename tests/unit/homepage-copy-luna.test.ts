import { afterEach, describe, expect, it, vi } from 'vitest'

import { __setDirectusRequesterForTests, getHomepageCopy } from '@/lib/directus'
import {
  emptyHomepageCopy,
  homepageCopyFallback,
  homepageCopyFromRecord,
  HOMEPAGE_COPY_FIELDS,
} from '@/lib/homepage-copy'
import {
  HOMEPAGE_COPY_ALIASES,
  HOMEPAGE_COPY_FIELD_NAMES,
  HOMEPAGE_COPY_FIELDS as MIGRATION_FIELDS,
} from '../../scripts/data/homepage-copy-fields.mjs'
import { HOMEPAGE_COPY_SEED } from '../../scripts/data/homepage-copy-seed.mjs'
import {
  applyHomepageCopyMigrationPlan,
  buildHomepageCopyMigrationPlan,
  readHomepageCopyMigrationSnapshot,
} from '../../scripts/lib/homepage-copy-migration.mjs'

const allFields = Object.fromEntries(
  HOMEPAGE_COPY_FIELDS.map((field) => [field, `custom:${field}`])
)
const publishedRow = { id: 1, key: 'main', status: 'published' as const, stats: [], ...allFields }

afterEach(() => __setDirectusRequesterForTests(null))

describe('Luna independent homepage CMS contract', () => {
  it('renders the locale-specific published singleton and preserves action links at the consumer boundary', async () => {
    __setDirectusRequesterForTests(async () => publishedRow)
    const zh = await getHomepageCopy('zh-CN', homepageCopyFallback('zh-CN'))
    const en = await getHomepageCopy('en', homepageCopyFallback('en'))
    expect(zh.hero.titleLines).toEqual([
      'custom:zh_hero_title_first',
      'custom:zh_hero_title_second',
    ])
    expect(en.cta.actionLabel).toBe('custom:en_cta_action_label')
  })

  it('keeps successful empty content empty while only unavailable errors fall back', async () => {
    __setDirectusRequesterForTests(async () => ({
      ...publishedRow,
      ...Object.fromEntries(HOMEPAGE_COPY_FIELDS.map((field) => [field, null])),
    }))
    await expect(getHomepageCopy('zh-CN', homepageCopyFallback('zh-CN'))).resolves.toEqual(
      emptyHomepageCopy()
    )

    __setDirectusRequesterForTests(async () => {
      throw Object.assign(new Error('forbidden'), { status: 403 })
    })
    await expect(getHomepageCopy('zh-CN', homepageCopyFallback('zh-CN'))).rejects.toThrow(
      /unauthorized.*403/i
    )

    __setDirectusRequesterForTests(async () => {
      throw Object.assign(new Error('down'), { status: 503 })
    })
    await expect(getHomepageCopy('zh-CN', homepageCopyFallback('zh-CN'))).resolves.toEqual(
      homepageCopyFallback('zh-CN')
    )
  })

  it('rejects a malformed contract and keeps a dry-run migration read-only for singleton REST data', async () => {
    __setDirectusRequesterForTests(async () => ({
      ...publishedRow,
      zh_hero_title_first: '<script>',
    }))
    await expect(getHomepageCopy('zh-CN', homepageCopyFallback('zh-CN'))).rejects.toThrow(
      /invalid.*homepage_content/i
    )

    const calls: Array<[string, string, unknown?]> = []
    const client = {
      request: async (method: string, path: string, body?: unknown) => {
        calls.push([method, path, body])
        if (path === '/fields/homepage_content') return [{ field: 'zh_hero_title_first' }]
        return { id: 1, key: 'main', status: 'published', zh_hero_title_first: 'edited' }
      },
    }
    const snapshot = await readHomepageCopyMigrationSnapshot(client)
    expect(snapshot.records.homepage_content).toMatchObject({ id: 1, status: 'published' })
    expect(calls.at(-1)?.[1]).toBe('/items/homepage_content?fields=id,status,zh_hero_title_first')
    const plan = buildHomepageCopyMigrationPlan(snapshot)
    expect(plan.issues[0]?.code).toBe('homepage_copy_migration_partial_schema')
    calls.length = 0
    await expect(applyHomepageCopyMigrationPlan(client, plan, { apply: true })).rejects.toThrow(
      /migration_blocked/
    )
    expect(calls).toEqual([])
    expect(HOMEPAGE_COPY_ALIASES).toHaveLength(4)
    expect(
      HOMEPAGE_COPY_ALIASES.every(
        ({ meta }) => JSON.stringify(meta.special) === JSON.stringify(['alias', 'no-data', 'group'])
      )
    ).toBe(true)
  })

  it('blocks a seed retry after PATCH failure and only recovers with explicit reviewed defaults', async () => {
    const initialPlan = buildHomepageCopyMigrationPlan({
      fields: { homepage_content: [] },
      records: { homepage_content: { id: 1, key: 'main', status: 'published' } },
    })
    const seedFailure = new Error('seed PATCH failed')
    const firstClient = {
      request: async (method: string, path: string) => {
        if (method === 'PATCH' && path === '/items/homepage_content') throw seedFailure
        return {}
      },
    }
    await expect(
      applyHomepageCopyMigrationPlan(firstClient, initialPlan, { apply: true })
    ).rejects.toBe(seedFailure)

    const retryPlan = buildHomepageCopyMigrationPlan({
      fields: {
        homepage_content: [
          ...HOMEPAGE_COPY_FIELD_NAMES.map((field) => ({ field })),
          ...HOMEPAGE_COPY_ALIASES.map(({ field }) => ({ field })),
        ],
      },
      records: {
        homepage_content: {
          id: 1,
          key: 'main',
          status: 'published',
          ...Object.fromEntries(HOMEPAGE_COPY_FIELD_NAMES.map((field) => [field, null])),
        },
      },
    })
    expect(retryPlan.issues[0]?.code).toBe('homepage_copy_migration_seed_recovery_required')
    const retryClient = {
      request: vi.fn<(method: string, path: string, body?: unknown) => Promise<unknown>>(
        async () => ({})
      ),
    }
    await expect(
      applyHomepageCopyMigrationPlan(retryClient, retryPlan, { apply: true })
    ).rejects.toThrow(/seed_recovery_required/)
    expect(retryClient.request).not.toHaveBeenCalled()
    await expect(
      applyHomepageCopyMigrationPlan(retryClient, retryPlan, {
        apply: true,
        recoverReviewedDefaults: true,
      })
    ).resolves.toEqual({ fieldsCreated: 0, seeded: true })
    expect(retryClient.request).toHaveBeenCalledWith(
      'PATCH',
      '/items/homepage_content',
      HOMEPAGE_COPY_SEED
    )
  })

  it('sends Chinese translations in every group and field POST payload', async () => {
    const plan = buildHomepageCopyMigrationPlan({
      fields: { homepage_content: [] },
      records: { homepage_content: { id: 1, key: 'main', status: 'published' } },
    })
    const client = {
      request: vi.fn<(method: string, path: string, body?: unknown) => Promise<unknown>>(
        async () => ({})
      ),
    }
    await applyHomepageCopyMigrationPlan(client, plan, { apply: true })
    const posts = client.request.mock.calls.filter(([method]) => method === 'POST')
    expect(posts).toHaveLength(HOMEPAGE_COPY_ALIASES.length + HOMEPAGE_COPY_FIELD_NAMES.length)
    for (const [, , definition] of posts) {
      const translations = (definition as { meta?: { translations?: unknown[] } }).meta
        ?.translations
      expect(translations).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ language: 'zh-CN', translation: expect.any(String) }),
        ])
      )
    }
  })

  it('keeps CMS regex and runtime validation consistent for long B2B text and numeric variants', () => {
    const definition = MIGRATION_FIELDS.find(({ field }) => field === 'zh_hero_title_first')
    if (!definition) throw new Error('homepage copy title definition missing')
    const validation = definition.meta.validation as Record<string, { _regex: string }>
    const regex = new RegExp(validation.zh_hero_title_first._regex)
    const cases = [
      ['B2B、B2C 与 O2O 服务', true],
      ['B2B'.repeat(53), true],
      ['B2B'.repeat(54), false],
      ['文'.repeat(160), true],
      ['文'.repeat(161), false],
      ['服务150个品牌', false],
      ['服务１５０个品牌', false],
      ['服务①个品牌', false],
      ['服务⑴个品牌', false],
      ['服务١٥٠个品牌', false],
      ['A\u0000B', false],
      ['first\nsecond', false],
    ] as const
    for (const [value, valid] of cases) expect(regex.test(value), JSON.stringify(value)).toBe(valid)

    expect(() =>
      homepageCopyFromRecord('zh-CN', { zh_hero_title_first: 'B2B'.repeat(53) })
    ).not.toThrow()
    for (const [value] of cases.filter(([, valid]) => !valid)) {
      expect(() => homepageCopyFromRecord('zh-CN', { zh_hero_title_first: value })).toThrow()
    }
  })
})
