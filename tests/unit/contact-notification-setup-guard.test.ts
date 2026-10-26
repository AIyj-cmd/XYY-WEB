import { describe, expect, it, vi } from 'vitest'
import { createCmsSetupRuntime } from '../../scripts/lib/cms-setup-runtime.mjs'
import { CORE_CONTENT_COLLECTION_DEFINITIONS } from '../../scripts/data/core-content-collection-definitions.mjs'

const definition = CORE_CONTENT_COLLECTION_DEFINITIONS.find(({ name }) => name === 'contact_leads')!

describe('contact notification safe setup', () => {
  it('preflights the setup entry point before any unrelated collection writes', async () => {
    const request = vi.fn(async (method: string, path: string) => {
      if (method === 'GET' && path === '/collections') return [{ collection: 'contact_leads' }]
      if (method === 'GET' && path === '/fields/contact_leads') return []
      throw new Error('unexpected mutation')
    })
    const previousArgv = process.argv
    vi.resetModules()
    vi.doMock('../../scripts/lib/directus-admin.mjs', () => ({
      createDirectusAdminClient: () => ({ request }),
    }))
    vi.stubEnv('DIRECTUS_TOKEN', 'mock-admin')
    process.argv = ['node', 'setup-cms.mjs', '--schema-only']
    try {
      await expect(import('../../scripts/setup-cms.mjs')).rejects.toThrow(
        /migration_required:contact_notifications/
      )
      expect(request.mock.calls.map(([method]) => method)).toEqual(['GET', 'GET'])
    } finally {
      process.argv = previousArgv
      vi.unstubAllEnvs()
      vi.doUnmock('../../scripts/lib/directus-admin.mjs')
      vi.resetModules()
    }
  })

  it('rejects old contact schemas before collection metadata or field writes', async () => {
    const request = vi.fn(async (method: string, path: string) => {
      if (method === 'GET' && path === '/collections')
        return [{ collection: 'contact_leads', meta: { icon: 'old-icon' } }]
      if (method === 'GET' && path === '/fields/contact_leads')
        return [{ field: 'name', type: 'string' }]
      throw new Error('unexpected mutation')
    })
    await expect(createCmsSetupRuntime({ request }).createCollection(definition)).rejects.toThrow(
      /migration_required:contact_notifications/
    )
    expect(request.mock.calls.map(([method]) => method)).toEqual(['GET', 'GET'])
  })

  it('still permits an entirely new contact collection with pending as the new-row default', async () => {
    const request = vi.fn(async (method: string, path: string) => {
      if (method === 'GET' && path === '/collections') return []
      return null
    })
    await createCmsSetupRuntime({ request }).createCollection(definition)
    expect(request).toHaveBeenCalledWith(
      'POST',
      '/fields/contact_leads',
      expect.objectContaining({
        field: 'notification_status',
        schema: { default_value: 'pending', is_nullable: true },
      })
    )
  })
})
