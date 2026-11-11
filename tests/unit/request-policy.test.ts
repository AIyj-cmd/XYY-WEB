import { describe, expect, it, vi } from 'vitest'

import { createCanonicalRedirect, resolveRequestProtocol } from '../../server/request-policy.mjs'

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

describe('canonical redirect policy', () => {
  it('uses forwarded protocol only after trusted middleware has normalized it', () => {
    expect(
      resolveRequestProtocol({
        socketEncrypted: false,
        trustedPeer: false,
        forwardedProto: 'https',
      })
    ).toBe('http')
    expect(
      resolveRequestProtocol({ socketEncrypted: false, trustedPeer: true, forwardedProto: 'https' })
    ).toBe('https')
    expect(
      resolveRequestProtocol({
        socketEncrypted: false,
        trustedPeer: true,
        forwardedProto: 'https, http',
      })
    ).toBe('http')
    expect(
      resolveRequestProtocol({ socketEncrypted: true, trustedPeer: true, forwardedProto: 'evil' })
    ).toBe('https')
  })
  it.each([
    ['//attacker.example/', '/attacker.example'],
    [String.raw`\\attacker.example\path/`, String.raw`/attacker.example\path`],
    [String.raw`/\attacker.example/`, '/attacker.example'],
  ])('keeps a leading-separator path on the current origin: %s', (path, expectedLocation) => {
    const { redirect, next } = runCanonicalRedirect(path)

    expect(redirect).toHaveBeenCalledWith(301, expectedLocation)
    expect(next).not.toHaveBeenCalled()

    const location = redirect.mock.calls[0]?.[1]
    expect(new URL(location, config.formalOrigin).origin).toBe(config.formalOrigin)
    expect(location).not.toMatch(/^[\\/]{2}/)
  })

  it('preserves the query while normalizing an unsafe path', () => {
    const { redirect } = runCanonicalRedirect('//attacker.example/', '//attacker.example/?next=1')

    expect(redirect).toHaveBeenCalledWith(301, '/attacker.example?next=1')
  })

  it('continues without redirecting an already canonical path', () => {
    const { redirect, next } = runCanonicalRedirect('/product')

    expect(redirect).not.toHaveBeenCalled()
    expect(next).toHaveBeenCalledOnce()
  })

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

  it.each([
    ['/supply-chain-whitepapers', '/supply-chain-whitepapers/?source=canonical'],
    ['/senlinqikan', '/supply-chain-whitepapers/?source=legacy'],
    ['/senlinqikan/', '/supply-chain-whitepapers/?source=legacy-slash'],
  ])('redirects %s once to the new canonical publication URL', (path, expectedLocation) => {
    const { redirect, next } = runCanonicalRedirect(
      path,
      `${path}?source=${expectedLocation.split('=')[1]}`
    )

    expect(redirect).toHaveBeenCalledOnce()
    expect(redirect).toHaveBeenCalledWith(301, expectedLocation)
    expect(next).not.toHaveBeenCalled()
  })

  it('continues without redirecting the canonical publication URL or its resources', () => {
    for (const path of [
      '/supply-chain-whitepapers/',
      '/senlinqikan/pdf/14.pdf',
      '/senlinqikan/covers/14.jpg',
    ]) {
      const { redirect, next } = runCanonicalRedirect(path)

      expect(redirect).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalledOnce()
    }
  })

  it('canonicalizes every known whitepaper issue while leaving unknown identifiers for Astro 404', () => {
    expect(
      runCanonicalRedirect('/supply-chain-whitepapers/1', '/supply-chain-whitepapers/1?source=card')
        .redirect
    ).toHaveBeenCalledWith(301, '/supply-chain-whitepapers/1/?source=card')
    expect(
      runCanonicalRedirect(
        '/supply-chain-whitepapers/14',
        '/supply-chain-whitepapers/14?source=pdf'
      ).redirect
    ).toHaveBeenCalledWith(301, '/supply-chain-whitepapers/14/?source=pdf')
    expect(runCanonicalRedirect('/supply-chain-whitepapers/14/').next).toHaveBeenCalledOnce()
    expect(runCanonicalRedirect('/supply-chain-whitepapers/014').next).toHaveBeenCalledOnce()
    expect(runCanonicalRedirect('/supply-chain-whitepapers/15/').next).toHaveBeenCalledOnce()
  })

  it('keeps ordinary trailing-slash, formal-origin, and legacy-origin normalization', () => {
    expect(runCanonicalRedirect('/product/').redirect).toHaveBeenCalledWith(301, '/product')
    expect(
      runCanonicalRedirect('/product/', '/product/?source=www', config, {
        hostname: 'www.56xyy.com',
      }).redirect
    ).toHaveBeenCalledWith(301, 'https://56xyy.com/product?source=www')

    const legacyConfig = {
      ...config,
      enableDomainRedirects: true,
      legacyHosts: new Set(['legacy.example']),
    }
    expect(
      runCanonicalRedirect('/product/', '/product/?source=legacy', legacyConfig, {
        hostname: 'legacy.example',
      }).redirect
    ).toHaveBeenCalledWith(301, 'https://56xyy.com/product?source=legacy')
  })

  it('redirects HTTP safe requests to the configured HTTPS origin without using Host', () => {
    const httpsConfig = {
      ...config,
      publicSiteOrigin: 'https://8.138.148.179',
      formalOrigin: 'https://8.138.148.179',
      formalHost: '8.138.148.179',
    }

    for (const method of ['GET', 'HEAD']) {
      const { redirect, next } = runCanonicalRedirect(
        '/contact',
        '/contact?source=http',
        httpsConfig,
        {
          hostname: 'attacker.example',
          method,
          protocol: 'http',
        }
      )
      expect(redirect).toHaveBeenCalledWith(308, 'https://8.138.148.179/contact?source=http')
      expect(next).not.toHaveBeenCalled()
    }
  })

  it('rejects HTTP unsafe methods before they can reach business middleware', () => {
    const { next, redirect, send, status } = runCanonicalRedirect(
      '/api/contact',
      '/api/contact',
      { ...config, publicSiteOrigin: 'https://8.138.148.179' },
      { method: 'POST', protocol: 'http', hostname: 'attacker.example' }
    )

    expect(redirect).not.toHaveBeenCalled()
    expect(status).toHaveBeenCalledWith(400)
    expect(send).toHaveBeenCalledWith('HTTPS Required')
    expect(next).not.toHaveBeenCalled()
  })
})
