import { describe, expect, it, vi } from 'vitest'

import { createCanonicalRedirect } from '../../server/request-policy.mjs'

const config = {
  formalHost: '56xyy.com',
  formalOrigin: 'https://56xyy.com',
  legacyHosts: new Set<string>(),
  enableDomainRedirects: false,
}
type RequestPolicyConfig = typeof config & {
  publicSiteOrigin?: string
  isProductionDomain?: boolean
}

function runCanonicalRedirect(
  path: string,
  originalUrl = path,
  requestConfig: RequestPolicyConfig = config,
  request: Partial<{
    hostname: string
    method: string
    protocol: string
    forwardedProto: string
  }> = {}
) {
  const redirect = vi.fn()
  const next = vi.fn()
  const send = vi.fn()
  const type = vi.fn().mockReturnThis()
  const status = vi.fn().mockReturnThis()
  const middleware = createCanonicalRedirect(requestConfig)

  middleware(
    {
      hostname: request.hostname ?? requestConfig.formalHost,
      method: request.method ?? 'GET',
      protocol: request.protocol ?? 'https',
      path,
      originalUrl,
      get: vi.fn(() => request.forwardedProto),
    },
    {
      redirect,
      send,
      status,
      type,
      locals: { requestProtocol: request.forwardedProto ?? request.protocol ?? 'https' },
    },
    next
  )

  return { redirect, next, send, status, type }
}

describe('Guangzhou canonical redirect', () => {
  it.each(['GET', 'HEAD'])('merges the Guangzhou URL into South China for %s', (method) => {
    for (const path of ['/guangzhou-xiefu-yuncang', '/guangzhou-xiefu-yuncang/']) {
      const { redirect, next } = runCanonicalRedirect(
        path,
        `${path}?utm_source=search&next=https%3A%2F%2Fexample.com`,
        config,
        { method }
      )

      expect(redirect).toHaveBeenCalledOnce()
      expect(redirect).toHaveBeenCalledWith(
        301,
        '/huanan-xiefu-yuncang?utm_source=search&next=https%3A%2F%2Fexample.com'
      )
      expect(next).not.toHaveBeenCalled()
    }
    const destination = runCanonicalRedirect('/huanan-xiefu-yuncang')
    expect(destination.redirect).not.toHaveBeenCalled()
    expect(destination.next).toHaveBeenCalledOnce()
  })

  it('combines Guangzhou and formal-host normalization without an intermediate URL', () => {
    const { redirect } = runCanonicalRedirect(
      '/guangzhou-xiefu-yuncang/',
      '/guangzhou-xiefu-yuncang/?source=old-link',
      config,
      { hostname: 'www.56xyy.com' }
    )
    expect(redirect).toHaveBeenCalledWith(
      301,
      'https://56xyy.com/huanan-xiefu-yuncang?source=old-link'
    )
  })
})
