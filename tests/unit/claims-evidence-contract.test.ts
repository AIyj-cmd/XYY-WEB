import { describe, expect, it } from 'vitest'
import { ALL_PUBLIC_PAGES, type BrandClaim } from '@/lib/claims/types'
import { ClaimContractError, validateClaimRegistry } from '@/lib/claims/validation'

const baseClaim: BrandClaim = {
  claimKey: 'sample_verified_metric',
  displayValue: '98.5%',
  rawValue: 98.5,
  unit: '%',
  scope: '示例审核指标',
  periodStart: '2026-01-01',
  periodEnd: '2026-06-30',
  sourceType: 'operational_record',
  sourceReference: '2026上半年WMS月报',
  evidenceAttachments: ['docs/evidence/2026-h1-wms-summary.pdf'],
  verifiedBy: '业务负责人',
  verifiedAt: '2026-07-05',
  expiresAt: null,
  publishStatus: 'approved',
  allowedPages: ALL_PUBLIC_PAGES,
  notes: '由业务一手台账核验。',
}

describe('claims period and evidence attachment validation', () => {
  it('accepts valid statistical periods and relative attachment paths', () => {
    expect(() => validateClaimRegistry({ sample: baseClaim })).not.toThrow()
  })

  it('rejects reversed or malformed statistical periods', () => {
    expect(() =>
      validateClaimRegistry({
        badOrder: { ...baseClaim, periodStart: '2026-07-01', periodEnd: '2026-06-30' },
      })
    ).toThrow(ClaimContractError)
    expect(() =>
      validateClaimRegistry({
        badDate: { ...baseClaim, periodStart: 'not-a-date', periodEnd: null },
      })
    ).toThrow(ClaimContractError)
  })

  it('rejects empty, absolute, or parent-traversing attachment paths', () => {
    for (const badPath of ['', '   ', '/etc/passwd', '../secret.pdf']) {
      expect(() =>
        validateClaimRegistry({
          badAttachment: { ...baseClaim, evidenceAttachments: [badPath] },
        })
      ).toThrow(ClaimContractError)
    }
  })
})
