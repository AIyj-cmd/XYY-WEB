import { afterEach, describe, expect, it, vi } from 'vitest'

import { CASE_DESCRIPTION_CANDIDATES } from '@/data/cases/description-candidates'
import { translateCases } from '@/i18n/cases'
import { CANDIDATE_ENGLISH_CASE_DESCRIPTIONS } from '@/i18n/case-description-candidates'
import { ENGLISH_CASE_COPY } from '@/i18n/cases-copy'
import { CASE_DESCRIPTION_CANDIDATE_SOURCE_DIGESTS } from '@/i18n/case-sources'
import { __setDirectusRequesterForTests, getCases, type Case } from '@/lib/directus'

import { APPROVED_UNIFIED_CASE_SEEDS } from '../../scripts/data/approved-cms-page-seeds.mjs'

const caseSlugs = ['ur', 'maxrieny', 'xingmian', 'meiyi', 'romi-studio', 'inman'] as const
const chineseCharacters = (value: string) => [...value.matchAll(/[\u3400-\u9fff]/g)].length
const currentUr = {
  id: 1,
  sort: 1,
  slug: 'ur',
  category: '快时尚女装',
  label: 'UR（Urban Revivo）',
  name: 'UR',
  full_name: 'Urban Revivo（UR）',
  case_description:
    'UR 是中国头部快时尚女装品牌。在天猫超品日期间，UR 创下服饰类目 GMV 新纪录，官方旗舰店同比增长 116%；618 大促斩获天猫、抖音、京东三大平台女装榜首。全球门店超 400 家，覆盖新加坡、泰国、菲律宾等海外市场。',
  stats: [
    { label: '总库存量', value: '260万+', unit: '件' },
    { label: 'SKU 数量', value: '13万+', unit: '' },
    { label: '仓库面积', value: '10万+', unit: '㎡' },
    { label: '日均入库量', value: '6万+', unit: '件/日' },
    { label: '峰值 B2C', value: '10万+', unit: '件/日' },
    { label: '日均 B2C', value: '5万+', unit: '件/日' },
    { label: '日均 B2B', value: '2万+', unit: '件/日' },
    { label: '日均退货量', value: '3万+', unit: '件/日' },
  ],
  metrics: '总库存量 260万+件 · SKU 数量 13万+ · 仓库面积 10万+㎡',
  details:
    'UR 是中国头部快时尚女装品牌。在天猫超品日期间，UR 创下服饰类目 GMV 新纪录，官方旗舰店同比增长 116%；618 大促斩获天猫、抖音、京东三大平台女装榜首。全球门店超 400 家，覆盖新加坡、泰国、菲律宾等海外市场。',
  tags: ['合作自2017年', 'B2C+B2B全渠道', 'RFID全面上线', '唯品会JIT/JITX'],
  img: '/images/cases/ur.webp',
} satisfies Case

afterEach(() => {
  __setDirectusRequesterForTests(null)
})

describe('reviewed case-description candidates', () => {
  it('keeps six distinct, readable Chinese CMS candidates above the agreed body length', () => {
    expect(Object.keys(CASE_DESCRIPTION_CANDIDATES)).toEqual(caseSlugs)

    const bodies = caseSlugs.map((slug) => CASE_DESCRIPTION_CANDIDATES[slug])
    expect(new Set(bodies).size).toBe(caseSlugs.length)

    for (const body of bodies) {
      const paragraphs = body.split(/\n\s*\n/)
      expect(chineseCharacters(body)).toBeGreaterThanOrEqual(400)
      expect(paragraphs).toHaveLength(4)
      expect(paragraphs.every((paragraph) => chineseCharacters(paragraph) >= 90)).toBe(true)
    }
  })

  it('pairs every candidate with reviewed English text and a fixed candidate source digest', () => {
    expect(Object.keys(CASE_DESCRIPTION_CANDIDATE_SOURCE_DIGESTS)).toEqual(caseSlugs)

    for (const slug of caseSlugs) {
      expect(CASE_DESCRIPTION_CANDIDATE_SOURCE_DIGESTS[slug]).toMatch(/^[a-f0-9]{64}$/)
      const english = CANDIDATE_ENGLISH_CASE_DESCRIPTIONS[slug]
      expect(english.split(/\n\s*\n/)).toHaveLength(4)
      expect(/[\u3400-\u9fff]/.test(english)).toBe(false)
    }
  })

  it('rechecks the same case object after editing and restoring either reviewed edition', async () => {
    const rows = APPROVED_UNIFIED_CASE_SEEDS.map((row, index) => ({ ...row, id: index + 1 }))
    __setDirectusRequesterForTests(async () => structuredClone(rows))
    const cases = await getCases()
    const warnings = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      for (const slug of caseSlugs) {
        const item = cases.find((entry) => entry.slug === slug)!
        const original = { case_description: item.case_description, details: item.details }
        for (const scope of ['cases', 'home', 'llms'] as const) {
          const read = () => translateCases([item], scope).map((entry) => entry.case_description)
          const initial = read()
          expect(initial).toEqual([ENGLISH_CASE_COPY[slug].description(scope)])
          item.case_description = item.details = CASE_DESCRIPTION_CANDIDATES[slug]
          expect(read()).toEqual([CANDIDATE_ENGLISH_CASE_DESCRIPTIONS[slug]])
          item.tags.push('unreviewed fixture edit')
          expect(read()).toEqual([])
          item.tags.pop()
          expect(read()).toEqual([CANDIDATE_ENGLISH_CASE_DESCRIPTIONS[slug]])
          Object.assign(item, original)
          expect(read()).toEqual(initial)
        }
      }
      expect(warnings).toHaveBeenCalledTimes(caseSlugs.length * 3)
    } finally {
      warnings.mockRestore()
    }
  })

  it('uses getCases normalization before selecting old or candidate English copy', async () => {
    __setDirectusRequesterForTests(async () => [currentUr])
    const [oldSource] = await getCases()
    const candidateUr = {
      ...oldSource,
      case_description: CASE_DESCRIPTION_CANDIDATES.ur,
      details: CASE_DESCRIPTION_CANDIDATES.ur,
    }

    const [oldTranslation] = translateCases([oldSource])
    const [candidateTranslation] = translateCases([candidateUr])

    expect(oldTranslation.case_description).toBe(ENGLISH_CASE_COPY.ur.description('cases'))
    expect(candidateTranslation.case_description).toBe(CANDIDATE_ENGLISH_CASE_DESCRIPTIONS.ur)
    expect(candidateTranslation.case_description).not.toBe(oldTranslation.case_description)
    expect(translateCases([{ ...candidateUr, tags: [...candidateUr.tags, 'unreviewed'] }])).toEqual(
      []
    )
  })
})
