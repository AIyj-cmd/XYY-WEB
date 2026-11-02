import { createHash } from 'node:crypto'

import type { Case } from '@/lib/directus'

type ReviewedCaseSource = Pick<
  Case,
  | 'slug'
  | 'category'
  | 'label'
  | 'name'
  | 'full_name'
  | 'case_description'
  | 'stats'
  | 'metrics'
  | 'details'
  | 'tags'
>

/**
 * Reviewed fingerprints for the six cases returned by the staging CMS snapshot.
 * Image URLs and accent colors are presentation fields and intentionally remain
 * outside the source binding so published media can change without discarding
 * reviewed English copy.
 */
export const PUBLISHED_CASE_SOURCE_DIGESTS = {
  ur: '6e140d58c2520ba2ff93cd27a03f77fb231a7d1d185050f2954c2e653bcec93c',
  maxrieny: 'bd354f4aa0ac90dadbfa752ebe897532cb77b713e182ba404154bcd897c3fd6f',
  xingmian: '59193b0bd0c099464f50de2652753a66bfd1860df1f2da5b60825041ef84198b',
  meiyi: '27bdee7e30af025cdf3cfbfc5c09cc493ac7bcbc15d4439a17c53ba13dddb866',
  'romi-studio': 'db474d484cc4f7d62b78bb75a6469a8456ad32d716736848990d412b46e917eb',
  toyouth: 'c3303a968296a1d265e5fa2620f13012b5f884a0924b5b448893d28d39b86f55',
} as const

/** Reviewed source digests after only the six candidate `case_description` values change. */
export const CASE_DESCRIPTION_CANDIDATE_SOURCE_DIGESTS = {
  ur: 'c977fc86e375d93bd155333b0555a72e7e6d422659ac3b835393a78188a8f701',
  maxrieny: 'c94a95ef47dfc2da96a7f29c435b68e0b6479358afdbd9f3601b70cf81302694',
  xingmian: 'c5511fa7aa8bae16a82284b46b1d9f7a6fa13087b95a6f5478b47aa85066c5d1',
  meiyi: '3d67237962ec100ab54e7f0fa4e4d8e53fe4e5fe0ce3e79ccd2d7cf1d90712e0',
  'romi-studio': 'd4edbb559a2064d028a914cd5573a71f6b10b990467014176fe83e2996a1491d',
  inman: '759cc6583d2f6045f5c13f89645403eae8f11b7c2a43b11dada4999f18c0442d',
} as const

/**
 * Reviewed initial CMS content (XYY-20261010-08), after getCases normalizes
 * details and metrics. These are fixed review snapshots, never derived from
 * mutable seed data at runtime. The first five also match the published source;
 * Inman's initial tags describe the same reviewed all-channel inventory service.
 */
export const INITIAL_CASE_SOURCE_DIGESTS = {
  ur: '6e140d58c2520ba2ff93cd27a03f77fb231a7d1d185050f2954c2e653bcec93c',
  maxrieny: 'bd354f4aa0ac90dadbfa752ebe897532cb77b713e182ba404154bcd897c3fd6f',
  xingmian: '59193b0bd0c099464f50de2652753a66bfd1860df1f2da5b60825041ef84198b',
  meiyi: '27bdee7e30af025cdf3cfbfc5c09cc493ac7bcbc15d4439a17c53ba13dddb866',
  'romi-studio': 'db474d484cc4f7d62b78bb75a6469a8456ad32d716736848990d412b46e917eb',
  inman: 'e00dc690b70f5ba7390dff1c17474de0b9179ec564c3291bfd32fa81d055ea2c',
} as const

export function reviewedCaseSource(item: Case): ReviewedCaseSource {
  return {
    slug: item.slug,
    category: item.category,
    label: item.label,
    name: item.name,
    full_name: item.full_name,
    case_description: item.case_description,
    stats: item.stats,
    metrics: item.metrics,
    details: item.details,
    tags: item.tags,
  }
}

export function reviewedCaseSourceDigest(item: Case) {
  return createHash('sha256')
    .update(JSON.stringify(reviewedCaseSource(item)))
    .digest('hex')
}
