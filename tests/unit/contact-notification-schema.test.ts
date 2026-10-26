import { describe, expect, it, vi } from 'vitest'
import {
  applyContactNotificationSchemaPlan,
  buildContactNotificationSchemaPlan,
  parseContactNotificationMigrationOptions,
  readContactNotificationSnapshot,
} from '../../scripts/lib/contact-notification-schema.mjs'
import { CORE_CONTENT_COLLECTION_DEFINITIONS } from '../../scripts/data/core-content-collection-definitions.mjs'
import { CONTACT_NOTIFICATION_SETTINGS_DEFINITION } from '../../scripts/data/contact-notification-collection-definitions.mjs'
import { CMS_CONTENT_COLLECTIONS, CMS_PRIVATE_COLLECTIONS } from '../../config/cms-collections.mjs'

const settingsName = 'contact_notification_settings'
const leadDefinition = CORE_CONTENT_COLLECTION_DEFINITIONS.find(
  ({ name }) => name === 'contact_leads'
)!
const env = { DIRECTUS_URL: 'http://127.0.0.1:8055', DIRECTUS_TOKEN: 'mock-admin' }
const args = ['--apply', `--target=${env.DIRECTUS_URL}`, '--confirm-environment=local']

function mockCms() {
  const collections: any[] = [
    { collection: 'operations_content', schema: null, meta: {} },
    { collection: 'contact_leads', meta: { group: 'operations_content' } },
  ]
  const fields: Record<string, any[]> = {
    contact_leads: structuredClone(leadDefinition.fields).filter(
      ({ field }) => !field.startsWith('notification_') && field !== 'country_or_region'
    ),
  }
  const phone = fields.contact_leads.find(({ field }) => field === 'phone')
  phone.meta.required = true
  phone.schema.is_nullable = false
  const historical: Record<string, unknown> = {
    name: '历史客户',
    phone: '13800000000',
    service: 'legacy-service',
  }
  let settings: any = null
  const request = vi.fn(async (method: string, path: string, body?: any) => {
    if (method === 'GET' && path === '/collections') return collections
    if (method === 'GET' && path.startsWith('/fields/')) return fields[path.split('/')[2]]
    if (method === 'GET' && path === `/items/${settingsName}?fields=id`)
      return { id: settings?.id ?? null }
    if (method === 'GET' && path === `/items/${settingsName}?fields=id,enabled,max_attempts`)
      return (
        settings && {
          id: settings.id,
          enabled: settings.enabled,
          max_attempts: settings.max_attempts,
        }
      )
    if (method === 'POST' && path === '/collections') {
      collections.push({ collection: body.collection, meta: body.meta })
      fields[body.collection] = []
    } else if (method === 'PATCH' && path.startsWith('/collections/')) {
      Object.assign(
        collections.find(({ collection }) => collection === path.split('/')[2]).meta,
        body.meta
      )
    } else if (method === 'POST' && path.startsWith('/fields/')) {
      const name = path.split('/')[2]
      fields[name].push(structuredClone(body))
      if (name === 'contact_leads') historical[body.field] = body.schema?.default_value ?? null
    } else if (method === 'PATCH' && path.startsWith('/fields/')) {
      const [, , name, key] = path.split('/')
      const field = fields[name].find(({ field }) => field === key)
      for (const [section, value] of Object.entries(body))
        field[section] = { ...field[section], ...(value as object) }
    } else if (method === 'POST' && path === `/items/${settingsName}`) {
      throw Object.assign(new Error('Route does not exist for singleton POST'), { status: 404 })
    } else if (method === 'PATCH' && path === `/items/${settingsName}`) {
      settings = { id: 1, ...settings, ...body }
    } else throw new Error(`unexpected request ${method} ${path}`)
    return null
  })
  return {
    request,
    fields,
    collections,
    historical,
    settings: () => settings,
    setSettings: (value: any) => {
      settings = value
    },
  }
}

describe('private contact notification schema migration', () => {
  it('keeps settings private, disabled by default, and webhook masked in the CMS', () => {
    expect(CMS_PRIVATE_COLLECTIONS).toContain(settingsName)
    expect(CMS_CONTENT_COLLECTIONS).not.toContain(settingsName)
    const fields = CONTACT_NOTIFICATION_SETTINGS_DEFINITION.fields
    expect(fields.find(({ field }) => field === 'enabled')).toMatchObject({
      schema: { default_value: false },
    })
    expect(fields.find(({ field }) => field === 'wecom_webhook')?.meta).toMatchObject({
      options: { masked: true },
    })
    expect(fields.find(({ field }) => field === 'max_attempts')?.meta).toMatchObject({
      validation: { _and: [{ max_attempts: { _gte: 1 } }, { max_attempts: { _lte: 5 } }] },
    })
  })

  it('defaults to dry-run and refuses missing, mismatched, unknown, or duplicate authorization flags', () => {
    expect(parseContactNotificationMigrationOptions([], env).apply).toBe(false)
    expect(() => parseContactNotificationMigrationOptions(args, env)).toThrow(/confirmation/)
    expect(() => parseContactNotificationMigrationOptions([...args, '--apply'], env)).toThrow(
      /duplicate/
    )
    expect(() => parseContactNotificationMigrationOptions(['--force'], env)).toThrow(
      /invalid_arguments/
    )
    expect(() =>
      parseContactNotificationMigrationOptions(args, {
        ...env,
        CONFIRM_CONTACT_NOTIFICATIONS: 'wrong:local',
      })
    ).toThrow(/confirmation/)
    expect(
      parseContactNotificationMigrationOptions(args, {
        ...env,
        CONFIRM_CONTACT_NOTIFICATIONS: `${env.DIRECTUS_URL}:local`,
      }).apply
    ).toBe(true)
    expect(() =>
      parseContactNotificationMigrationOptions([], { ...env, DIRECTUS_URL: 'https://example.com' })
    ).toThrow(/unapproved/)
  })

  it('previews schema and disabled initialization without writing to CMS', async () => {
    const cms = mockCms()
    const plan = buildContactNotificationSchemaPlan(await readContactNotificationSnapshot(cms))
    expect(plan.operations.length).toBeGreaterThan(0)
    expect(plan.initializeSettings).toBe(true)
    await expect(applyContactNotificationSchemaPlan(cms, plan)).resolves.toEqual({
      applied: 0,
      initialized: false,
    })
    expect(cms.request.mock.calls.every(([method]) => method === 'GET')).toBe(true)
  })

  it('applies and rereads idempotently without queueing historical leads or modifying permissions', async () => {
    const cms = mockCms()
    const plan = buildContactNotificationSchemaPlan(await readContactNotificationSnapshot(cms))
    await expect(
      applyContactNotificationSchemaPlan(cms, plan, { apply: true })
    ).resolves.toMatchObject({ verified: true, initialized: true })
    expect(cms.settings()).toEqual({ id: 1, enabled: false, max_attempts: 3 })
    expect(cms.historical).toMatchObject({
      name: '历史客户',
      phone: '13800000000',
      service: 'legacy-service',
      notification_status: null,
    })
    expect(
      cms.fields.contact_leads.find(({ field }) => field === 'notification_status').schema
        .default_value
    ).toBe('pending')
    expect(cms.fields.contact_leads.find(({ field }) => field === 'phone')).toMatchObject({
      meta: { required: false },
      schema: { is_nullable: true },
    })
    expect(
      cms.request.mock.calls.some(([, path]) =>
        /permissions|policies|items\/contact_leads/.test(path)
      )
    ).toBe(false)
    const next = buildContactNotificationSchemaPlan(await readContactNotificationSnapshot(cms))
    expect(next).toEqual({ operations: [], initializeSettings: false })
    cms.request.mockClear()
    await applyContactNotificationSchemaPlan(cms, next, { apply: true })
    expect(cms.request.mock.calls.every(([method]) => method === 'GET')).toBe(true)
  })

  it('preserves settings saved after preview and before disabled initialization', async () => {
    const cms = mockCms()
    const plan = buildContactNotificationSchemaPlan(await readContactNotificationSnapshot(cms))
    cms.setSettings({
      id: 4,
      enabled: true,
      max_attempts: 2,
      wecom_webhook: 'keep-existing-secret',
    })
    await applyContactNotificationSchemaPlan(cms, plan, { apply: true })
    expect(cms.settings()).toEqual({
      id: 4,
      enabled: true,
      max_attempts: 2,
      wecom_webhook: 'keep-existing-secret',
    })
    expect(
      cms.request.mock.calls.some(
        ([method, path]) => method !== 'GET' && path.startsWith('/items/')
      )
    ).toBe(false)
  })

  it('rejects incompatible existing field types before any mutation', async () => {
    const cms = mockCms()
    cms.fields.contact_leads.find(({ field }) => field === 'phone').type = 'integer'
    const snapshot = await readContactNotificationSnapshot(cms)
    expect(() => buildContactNotificationSchemaPlan(snapshot)).toThrow(/incompatible_field/)
    expect(cms.request.mock.calls.every(([method]) => method === 'GET')).toBe(true)
  })

  it('fails visibly when schema mutations do not survive readback', async () => {
    const cms = mockCms()
    const plan = buildContactNotificationSchemaPlan(await readContactNotificationSnapshot(cms))
    const request = vi.fn(async (method: string, path: string, body?: any) => {
      if (method !== 'GET') return null
      return cms.request(method, path, body)
    })
    await expect(
      applyContactNotificationSchemaPlan({ request }, plan, { apply: true })
    ).rejects.toThrow(/readback_failed/)
  })
})
