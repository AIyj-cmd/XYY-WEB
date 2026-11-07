import { describe, expect, it, vi } from 'vitest'

import {
  HOMEPAGE_COPY_FIELD_NAMES,
  HOMEPAGE_COPY_FIELDS,
} from '../../scripts/data/homepage-copy-fields.mjs'
import {
  applyHomepageCopyMigrationPlan,
  buildHomepageCopyMigrationPlan,
  readHomepageCopyMigrationSnapshot,
} from '../../scripts/lib/homepage-copy-migration.mjs'
import { installedHomepageCopySchema, migrationSnapshot } from '../helpers/homepage-copy-migration'

describe('homepage copy schema migration', () => {
  it('plans all fields and the exact reviewed initialization only for a wholly new field set', () => {
    const plan = buildHomepageCopyMigrationPlan(migrationSnapshot())
    expect(plan.schema.fields.map(({ field }) => field)).toEqual(HOMEPAGE_COPY_FIELD_NAMES)
    expect(plan.schema.aliases).toHaveLength(4)
    expect(plan.schema.fields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          field: 'zh_hero_title_first',
          type: 'text',
          meta: expect.objectContaining({
            interface: 'input',
            validation: expect.any(Object),
            validation_message: expect.stringContaining('纯文本'),
          }),
        }),
        expect.objectContaining({
          field: 'zh_hero_subtitle',
          meta: expect.objectContaining({ interface: 'input-multiline' }),
        }),
      ])
    )
    expect(plan.seed).toEqual(expect.objectContaining({ zh_hero_title_first: expect.any(String) }))
    expect(plan.issues).toEqual([])
    expect(plan.alreadyConfigured).toBe(false)
  })

  it('blocks a partial schema instead of guessing whether an existing blank should receive defaults', () => {
    const plan = buildHomepageCopyMigrationPlan(
      migrationSnapshot([{ field: 'zh_hero_title_first' }])
    )
    expect(plan.seed).toBeNull()
    expect(plan.schema.fields).toHaveLength(HOMEPAGE_COPY_FIELD_NAMES.length - 1)
    expect(plan.issues).toMatchObject([{ code: 'homepage_copy_migration_partial_schema' }])
  })

  it('is a no-op after all fields and form groups are installed', () => {
    const plan = buildHomepageCopyMigrationPlan({
      fields: { homepage_content: installedHomepageCopySchema() },
      records: {
        homepage_content: {
          id: 1,
          status: 'published',
          zh_hero_title_first: '已审核文案',
        },
      },
    })
    expect(plan).toMatchObject({
      schema: { fields: [], aliases: [] },
      seed: null,
      alreadyConfigured: true,
    })
  })

  it('refuses a missing, collection-shaped, or unpublished singleton rather than guessing a target', () => {
    expect(() =>
      buildHomepageCopyMigrationPlan({
        fields: { homepage_content: [] },
        records: { homepage_content: null },
      })
    ).toThrow(/requires_persisted_singleton/)
    expect(() =>
      buildHomepageCopyMigrationPlan({
        fields: { homepage_content: [] },
        records: {
          homepage_content: [
            { id: 1, status: 'published' },
            { id: 2, status: 'published' },
          ],
        },
      })
    ).toThrow(/requires_persisted_singleton/)
    expect(() =>
      buildHomepageCopyMigrationPlan({
        fields: { homepage_content: [] },
        records: { homepage_content: { id: 1, status: 'draft' } },
      })
    ).toThrow(/requires_published_singleton/)
  })

  it('never projects fields that have not been created and reads a Directus singleton object', async () => {
    const client = {
      request: vi.fn(async (_method: string, path: string) => {
        if (path === '/fields/homepage_content') return [{ field: 'zh_hero_title_first' }]
        return { id: 1, status: 'published', zh_hero_title_first: '已审核的标题' }
      }),
    }
    await expect(readHomepageCopyMigrationSnapshot(client)).resolves.toMatchObject({
      records: { homepage_content: { id: 1, status: 'published' } },
    })
    expect(client.request).toHaveBeenLastCalledWith(
      'GET',
      '/items/homepage_content?fields=id,status,zh_hero_title_first'
    )
  })

  it('never applies a partial schema plan', async () => {
    const plan = buildHomepageCopyMigrationPlan(
      migrationSnapshot([{ field: 'zh_hero_title_first' }])
    )
    const client = { request: vi.fn() }
    await expect(applyHomepageCopyMigrationPlan(client, plan, { apply: true })).rejects.toThrow(
      /homepage_copy_migration_blocked/
    )
    expect(client.request).not.toHaveBeenCalled()
  })

  it('uses a no-flag CMS pattern for normal text, forbidden controls, numeric variants, and boundaries', () => {
    const field = HOMEPAGE_COPY_FIELDS.find(({ field }) => field === 'zh_hero_title_first')
    if (!field) throw new Error('fixture field missing')
    const validation = field.meta.validation as Record<string, { _regex: string }>
    const regex = new RegExp(validation.zh_hero_title_first._regex)
    for (const [value, valid] of [
      ['正常中文文案', true],
      ['Normal English copy', true],
      ['B2B、B2C 与 O2O 协同', true],
      ['文'.repeat(160), true],
      ['文'.repeat(161), false],
      ['B2B'.repeat(53), true],
      ['B2B'.repeat(54), false],
      ['A\u0000B', false],
      ['first\nsecond', false],
      ['服务150个品牌', false],
      ['服务１５０个品牌', false],
      ['服务①个品牌', false],
      ['服务⑴个品牌', false],
      ['服务١٥٠个品牌', false],
    ] as const) {
      expect(regex.test(value), JSON.stringify(value)).toBe(valid)
    }
  })
})
