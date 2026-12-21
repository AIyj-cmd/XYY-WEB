#!/usr/bin/env node

import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { format, resolveConfig } from 'prettier'
import { APPROVED_CASE_SEEDS } from './data/approved-case-seeds.mjs'
import { SERVICE_PAGE_SLUGS } from './data/service-page-slugs.mjs'
import { publicationFromRecord } from '../src/data/publications/issue-record.ts'
import { parseVariable } from './lib/source-seed-extractor.mjs'
import { loadRawServicePageConfig } from './lib/service-page-static-config-source.mjs'
import { assertKnownClaimReferences } from './lib/claim-reference-validation.mjs'

const args = process.argv.slice(2)
if (args.length > 1 || (args.length === 1 && args[0] !== '--check')) {
  throw new Error('Usage: node scripts/generate-cms-content-seeds.mjs [--check]')
}
const checkOnly = args[0] === '--check'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (file) => readFileSync(resolve(root, file), 'utf8')

const caseDetails = parseVariable(
  read('src/data/brand/case-details.ts'),
  'case-details.ts',
  'CASE_DETAILS'
)
const caseDetailSeeds = Object.entries(caseDetails).map(([label, detail]) => ({
  status: 'published',
  label,
  slug: detail.slug,
  name: detail.name,
  full_name: detail.fullName,
  accent: detail.accent,
  description: detail.description,
}))
const unifiedCaseSeeds = APPROVED_CASE_SEEDS.map((item) => {
  const detail = caseDetails[item.label]
  return detail
    ? {
        ...item,
        slug: detail.slug,
        name: detail.name,
        full_name: detail.fullName,
        accent: detail.accent,
        img: detail.image,
        case_description: detail.description,
        stats: detail.stats,
      }
    : item
})

const publications = parseVariable(read('src/data/publications/issues.ts'), 'issues.ts', 'records')
  .map(publicationFromRecord)
  .map(({ isLatest, ...item }, index) => ({
    status: 'published',
    sort: index + 1,
    ...item,
    is_latest: isLatest,
  }))
const history = parseVariable(read('src/data/about/history.ts'), 'history.ts', 'ABOUT_HISTORY').map(
  ({ contentKey, ...item }, index) => ({
    status: 'published',
    content_key: contentKey,
    sort: index + 1,
    ...item,
  })
)
const honors = parseVariable(
  read('src/data/brand/organization.ts'),
  'organization.ts',
  'HONOR_CMS_SOURCE'
).map(({ contentKey, title }, index) => ({
  status: 'published',
  content_key: contentKey,
  sort: index + 1,
  title,
  image: `/about/honor/${index + 1}.jpg`,
}))

const servicePageConfig = loadRawServicePageConfig(root)
const servicePages = SERVICE_PAGE_SLUGS.map((slug) => {
  const props = servicePageConfig[slug]
  return {
    status: 'published',
    slug,
    title: props.title,
    description: props.description,
    breadcrumb_label: props.breadcrumbLabel,
    eyebrow: props.eyebrow,
    h1: props.h1,
    h1sub: props.h1sub,
    hero_desc: props.heroDesc,
    img_src: props.imgSrc,
    img_alt: props.imgAlt,
    content_desc: props.contentDesc,
    features_label: props.featuresLabel,
    stats: props.stats,
    features: props.features,
  }
})

const servicePageSeeds = servicePages.map((page) => ({
  status: page.status,
  slug: page.slug,
  title: page.title,
  description: page.description,
  breadcrumb_label: page.breadcrumb_label,
  eyebrow: page.eyebrow,
  h1: page.h1,
  h1sub: page.h1sub,
  hero_desc: page.hero_desc,
  img_src: page.img_src,
  img_alt: page.img_alt,
  content_desc: page.content_desc,
  features_label: page.features_label,
  stats: page.stats,
  features: page.features,
}))
const exports = {
  APPROVED_UNIFIED_CASE_SEEDS: unifiedCaseSeeds,
  APPROVED_CASE_DETAIL_SEEDS: caseDetailSeeds,
  APPROVED_PUBLICATION_SEEDS: publications,
  APPROVED_ABOUT_CONTENT_SEEDS: [
    {
      status: 'published',
      key: 'main',
      overview:
        '新亦源供应链总部位于广州，是专注鞋服垂直领域的云仓服务商。公司以鞋服为核心，延伸服务潮玩、美妆、箱包、IT电子、快消、医药、安防、智能家居等行业，围绕鞋服质检中心、鞋服仓配中心和商圈寄件平台“运到”构建一体化服务能力。目前合作品牌{{partnerBrands}}、服务门店{{servedStores}}、覆盖{{coveredCities}}城市、管理SKU {{managedSkus}}。',
      hero_description:
        '从仓储质检到履约交付，我们为鞋服品牌提前解决出货链路中的复杂问题。\n15年、{{employeeCount}}名员工、{{warehouseArea}}直营仓储，只为一件事：让发货更准确、高效、快捷。',
    },
  ],
  APPROVED_ABOUT_HISTORY_SEEDS: history,
  APPROVED_ABOUT_HONOR_SEEDS: honors,
  APPROVED_SITE_SETTING_SEEDS: [
    {
      status: 'published',
      key: 'main',
      phone: '400-6865-156',
      headquarters_label: '华南总部',
      headquarters_address: '广东省广州市黄埔区果园一路2号',
      icp: '粤ICP备17001688号',
      footer_description:
        '2011年成立，深耕鞋服物流15年。服务{{partnerBrands}}品牌、{{servedStores}}门店，覆盖{{coveredCities}}城市，直营仓储{{warehouseArea}}。',
    },
  ],
  APPROVED_SERVICE_PAGE_SEEDS: servicePageSeeds,
}

assertKnownClaimReferences(exports, { root, source: 'generate-cms-content-seeds' })

const raw = Object.entries(exports)
  .map(([name, value]) => `export const ${name} = ${JSON.stringify(value, null, 2)}`)
  .join('\n\n')
const outputPath = resolve(root, 'scripts/data/approved-cms-page-seeds.mjs')
const prettierConfig = (await resolveConfig(outputPath)) ?? {}
const output = await format(`// Generated file. Do not edit manually.\n${raw}\n`, {
  ...prettierConfig,
  parser: 'babel',
  filepath: outputPath,
})
if (checkOnly) {
  if (readFileSync(outputPath, 'utf8') !== output) {
    throw new Error('Generated CMS content is stale; run npm run cms:generate-content-seeds.')
  }
} else {
  writeFileSync(outputPath, output)
}
console.log(
  `${checkOnly ? 'Verified' : 'Generated'} ${servicePageSeeds.length} service pages, ${publications.length} publications, ${caseDetailSeeds.length} case details and about/site content.`
)
