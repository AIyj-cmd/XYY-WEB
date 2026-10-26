import { afterEach, describe, expect, it, vi } from 'vitest'
import { cmsContentStatus, contactStorageStatus } from '../../server/health.mjs'
import { CONTACT_CREATE_FIELDS, CONTENT_COLLECTIONS } from '../../server/runtime-permissions.mjs'

const env = {
  DIRECTUS_URL: 'https://directus.test',
  DIRECTUS_CONTENT_TOKEN: 'content-token',
  DIRECTUS_CONTACT_TOKEN: 'contact-create-token-32-bytes-long',
}
function contentPermissions(excludedCollection?: string) {
  return {
    data: Object.fromEntries(
      CONTENT_COLLECTIONS.map((collection: string) => [
        collection,
        { read: { access: collection === excludedCollection ? 'none' : 'partial' } },
      ])
    ),
  }
}
const contactPermissions = (fields = CONTACT_CREATE_FIELDS) => ({
  data: {
    contact_leads: { create: { access: 'partial', fields } },
  },
})

describe('split web health status', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('checks content and contact create permissions with distinct CMS tokens and no data writes', async () => {
    const fetchMock = vi.fn(async (input: string, init?: RequestInit) => {
      if (input.endsWith('/server/ping')) return new Response('pong')
      expect(input).toBe('https://directus.test/permissions/me')
      expect(init?.method).toBeUndefined()
      const contact = (init?.headers as Record<string, string>).Authorization.endsWith(
        env.DIRECTUS_CONTACT_TOKEN
      )
      return Response.json(contact ? contactPermissions() : contentPermissions())
    })
    vi.stubGlobal('fetch', fetchMock)
    await expect(cmsContentStatus(env)).resolves.toBe('ok')
    await expect(contactStorageStatus(env)).resolves.toBe('ok')
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('does not require a contact token for content health', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string) =>
        input.endsWith('/server/ping') ? new Response('pong') : Response.json(contentPermissions())
      )
    )
    await expect(
      cmsContentStatus({ DIRECTUS_URL: env.DIRECTUS_URL, DIRECTUS_CONTENT_TOKEN: 'content-token' })
    ).resolves.toBe('ok')
  })

  it('fails content health when a required collection is forbidden', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string) =>
        input.endsWith('/server/ping')
          ? new Response('pong')
          : Response.json(contentPermissions('news'))
      )
    )
    await expect(cmsContentStatus(env)).resolves.toBe('incomplete')
  })

  it.each([
    [{}, 'missing'],
    [{ ...env, DIRECTUS_CONTACT_TOKEN: 'short' }, 'missing'],
    [{ ...env, DIRECTUS_URL: 'http://directus.test' }, 'missing'],
    [env, 'unreachable'],
  ])('fails closed when contact storage is unavailable', async (value, expected) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{}', { status: 503 }))
    )
    await expect(contactStorageStatus(value)).resolves.toBe(expected)
  })

  it.each([{}, { data: { contact_leads: {} } }, contactPermissions(['name'])])(
    'rejects missing or incomplete create permissions',
    async (payload) => {
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => Response.json(payload))
      )
      await expect(contactStorageStatus(env)).resolves.toBe('incomplete')
    }
  )
})
