import { describe, expect, it } from 'vitest'

import { contactJson } from '@/lib/contact/http'

const headerCases: Array<{ headers: HeadersInit; name: string; retryAfter: string }> = [
  { name: 'Headers', headers: new Headers([['Retry-After', '12']]), retryAfter: '12' },
  { name: 'tuple', headers: [['Retry-After', '34']], retryAfter: '34' },
  { name: 'record', headers: { 'Retry-After': '56' }, retryAfter: '56' },
]

describe('contact JSON responses', () => {
  it.each(headerCases)('accepts a $name HeadersInit value and keeps no-store', (testCase) => {
    const response = contactJson({ code: 'rate_limited' }, 429, testCase.headers)

    expect(response.headers.get('retry-after')).toBe(testCase.retryAfter)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('content-type')).toBe('application/json; charset=utf-8')
  })
})
