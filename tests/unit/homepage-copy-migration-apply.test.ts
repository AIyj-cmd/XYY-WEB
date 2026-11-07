import { describe, expect, it, vi } from 'vitest'

import { HOMEPAGE_COPY_FIELD_NAMES } from '../../scripts/data/homepage-copy-fields.mjs'
import { HOMEPAGE_COPY_SEED } from '../../scripts/data/homepage-copy-seed.mjs'
import {
  applyHomepageCopyMigrationPlan,
  buildHomepageCopyMigrationPlan,
} from '../../scripts/lib/homepage-copy-migration.mjs'
import {
  emptyHomepageCopyRecord,
  installedHomepageCopySchema,
  migrationSnapshot,
} from '../helpers/homepage-copy-migration'

describe('homepage copy migration apply', () => {
  it('does not write in preview and writes translated schema before the guarded seed patch', async () => {
    const plan = buildHomepageCopyMigrationPlan(migrationSnapshot())
    const client = { request: vi.fn(async () => ({})) }
    await expect(applyHomepageCopyMigrationPlan(client, plan)).resolves.toEqual({
      fieldsCreated: 0,
      seeded: false,
    })
    expect(client.request).not.toHaveBeenCalled()
    await expect(applyHomepageCopyMigrationPlan(client, plan, { apply: true })).resolves.toEqual({
      fieldsCreated: HOMEPAGE_COPY_FIELD_NAMES.length,
      seeded: true,
    })
    expect(client.request.mock.calls.slice(0, 4)).toEqual(
      expect.arrayContaining([
        [
          'POST',
          '/fields/homepage_content',
          expect.objectContaining({ field: 'zh_homepage_hero_copy' }),
        ],
        [
          'POST',
          '/fields/homepage_content',
          expect.objectContaining({ field: 'en_homepage_cta_copy' }),
        ],
      ])
    )
    const schemaCreationCalls = client.request.mock.calls as unknown as Array<
      [string, string, unknown]
    >
    for (const [, , definition] of schemaCreationCalls.slice(
      0,
      4 + HOMEPAGE_COPY_FIELD_NAMES.length
    )) {
      expect(definition).toMatchObject({
        meta: { translations: [{ language: 'zh-CN', translation: expect.any(String) }] },
      })
    }
    expect(client.request.mock.calls.slice(4, 4 + HOMEPAGE_COPY_FIELD_NAMES.length)).toEqual(
      HOMEPAGE_COPY_FIELD_NAMES.map((field) => [
        'POST',
        '/fields/homepage_content',
        expect.objectContaining({ field }),
      ])
    )
    expect(client.request.mock.calls.at(-1)).toEqual([
      'PATCH',
      '/items/homepage_content',
      HOMEPAGE_COPY_SEED,
    ])
  })

  it('blocks a retry after a failed seed patch until the explicitly confirmed recovery succeeds', async () => {
    const initialPlan = buildHomepageCopyMigrationPlan(migrationSnapshot())
    const failure = new Error('seed write failed')
    const client = {
      request: vi.fn(async (method: string, path: string) => {
        if (method === 'PATCH' && path === '/items/homepage_content') throw failure
        return {}
      }),
    }
    await expect(applyHomepageCopyMigrationPlan(client, initialPlan, { apply: true })).rejects.toBe(
      failure
    )

    const retryPlan = buildHomepageCopyMigrationPlan({
      fields: { homepage_content: installedHomepageCopySchema() },
      records: {
        homepage_content: { id: 1, status: 'published', ...emptyHomepageCopyRecord() },
      },
    })
    expect(retryPlan).toMatchObject({
      alreadyConfigured: false,
      seed: null,
      recoverySeed: HOMEPAGE_COPY_SEED,
      issues: [{ code: 'homepage_copy_migration_seed_recovery_required' }],
    })
    const retryClient = { request: vi.fn() }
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
    expect(
      buildHomepageCopyMigrationPlan({
        fields: { homepage_content: installedHomepageCopySchema() },
        records: { homepage_content: { id: 1, status: 'published', ...HOMEPAGE_COPY_SEED } },
      })
    ).toMatchObject({
      alreadyConfigured: true,
      recoverySeed: null,
      issues: [],
    })
  })
})
