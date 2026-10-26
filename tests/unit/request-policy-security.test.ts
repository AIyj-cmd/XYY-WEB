import { describe, expect, it, vi } from 'vitest'

import { createSecurityHeaders } from '../../server/request-policy.mjs'

describe('request security headers', () => {
  it('uses a script policy without unsafe inline code or a loopback connect source', () => {
    const setHeader = vi.fn()
    const next = vi.fn()
    createSecurityHeaders({
      formalOrigin: 'https://56xyy.com',
      isProductionDomain: false,
      publicSiteOrigin: 'http://127.0.0.1:4399',
    })({}, { setHeader }, next)

    const csp = setHeader.mock.calls.find(([name]) => name === 'Content-Security-Policy')?.[1]
    const scriptSource = csp
      .split('; ')
      .find((directive: string) => directive.startsWith('script-src'))
    expect(scriptSource).toBe("script-src 'self'")
    expect(csp).toContain("connect-src 'self'")
    expect(csp).not.toContain('127.0.0.1')
    expect(next).toHaveBeenCalledOnce()
  })

  it('allows only the deployed GEOInflow scripts and collection endpoints in production', () => {
    const setHeader = vi.fn()
    const next = vi.fn()
    createSecurityHeaders({
      formalOrigin: 'https://56xyy.com',
      isProductionDomain: true,
      publicSiteOrigin: 'https://56xyy.com',
    })({}, { setHeader }, next)

    const csp = setHeader.mock.calls.find(([name]) => name === 'Content-Security-Policy')?.[1]
    const directives = csp.split('; ')
    expect(directives.find((value: string) => value.startsWith('script-src'))).toBe(
      "script-src 'self' https://8.138.148.179/script.js https://8.138.148.179/recorder.js"
    )
    expect(directives.find((value: string) => value.startsWith('connect-src'))).toBe(
      "connect-src 'self' https://8.138.148.179/api/send https://8.138.148.179/api/websites/807dbc95-9572-47e3-b149-7383e8237b32/recorder https://8.138.148.179/api/record"
    )
    expect(directives).toContain("object-src 'none'")
    expect(directives).toContain("base-uri 'self'")
    expect(directives).toContain("form-action 'self'")
    expect(directives).toContain("frame-ancestors 'self'")
    expect(csp).not.toContain("'unsafe-eval'")
    expect(csp).not.toContain('https://8.138.148.179;')
    expect(next).toHaveBeenCalledOnce()
  })
})
