import {
  HOMEPAGE_COPY_ALIASES,
  HOMEPAGE_COPY_FIELD_NAMES,
  HOMEPAGE_COPY_FIELDS,
} from '../data/homepage-copy-fields.mjs'
import { HOMEPAGE_COPY_SEED } from '../data/homepage-copy-seed.mjs'
import { fieldTranslations } from '../data/cms-admin-translations.mjs'

const collection = 'homepage_content'

function fieldsByName(fields) {
  return new Map(fields.map((field) => [field.field, field]))
}

function singleton(record) {
  if (!record || Array.isArray(record) || typeof record !== 'object') {
    throw new Error('homepage_copy_migration_requires_persisted_singleton')
  }
  return record
}

function withFieldTranslations(definition) {
  const translations = fieldTranslations(collection, definition.field)
  return {
    ...definition,
    meta: { ...definition.meta, ...(translations && { translations }) },
  }
}

function copyIsCompletelyEmpty(record) {
  return HOMEPAGE_COPY_FIELD_NAMES.every((name) => {
    const value = record[name]
    return value === null || value === undefined || value === ''
  })
}

export function buildHomepageCopyMigrationPlan(snapshot) {
  const fields = snapshot.fields?.[collection]
  const record = snapshot.records?.[collection]
  if (!Array.isArray(fields)) throw new Error('homepage_copy_migration_invalid_field_inventory')
  const persistedSingleton = singleton(record)
  if (persistedSingleton.status !== 'published') {
    throw new Error(
      `homepage_copy_migration_requires_published_singleton actual=${String(persistedSingleton.status)}`
    )
  }
  const currentFields = fieldsByName(fields)
  const missingFields = HOMEPAGE_COPY_FIELD_NAMES.filter((name) => !currentFields.has(name))
  const presentFields = HOMEPAGE_COPY_FIELD_NAMES.filter((name) => currentFields.has(name))
  const fieldsToCreate = missingFields.map((name) => {
    const definition = HOMEPAGE_COPY_FIELDS.find((field) => field.field === name)
    if (!definition) throw new Error(`homepage_copy_missing_definition field=${name}`)
    return withFieldTranslations(definition)
  })
  const aliasesToCreate = HOMEPAGE_COPY_ALIASES.filter(
    ({ field }) => !currentFields.has(field)
  ).map(withFieldTranslations)
  const partial = presentFields.length > 0 && missingFields.length > 0
  const seedRecoveryRequired =
    missingFields.length === 0 && copyIsCompletelyEmpty(persistedSingleton)
  const issues = partial
    ? [
        {
          code: 'homepage_copy_migration_partial_schema',
          message:
            '部分首页文案字段已存在。脚本不会覆盖现有编辑内容，也不会猜测留空字段是否应写入默认文案。请在 Directus 完成缺失字段和分组后，逐项确认中英文文案，再重新运行 dry-run。',
        },
      ]
    : seedRecoveryRequired
      ? [
          {
            code: 'homepage_copy_migration_seed_recovery_required',
            message:
              '首页文案字段已齐全但全部为空，无法区分 seed PATCH 失败和编辑者主动清空。默认不会写入任何内容。仅在确认首次迁移 seed PATCH 失败后，使用 --recover-reviewed-defaults 与独立确认值恢复审核默认文案。',
          },
        ]
      : []
  // Populate reviewed defaults only when this is an all-new field set. Once any
  // field exists, null/empty values are editorial choices and are never replaced.
  const seed = presentFields.length === 0 ? { ...HOMEPAGE_COPY_SEED } : null
  return {
    collection,
    schema: { aliases: aliasesToCreate, fields: fieldsToCreate },
    seed,
    recoverySeed: seedRecoveryRequired ? { ...HOMEPAGE_COPY_SEED } : null,
    issues,
    alreadyConfigured:
      missingFields.length === 0 && aliasesToCreate.length === 0 && !seedRecoveryRequired,
  }
}

export async function readHomepageCopyMigrationSnapshot(directus) {
  const fields = await directus.request('GET', `/fields/${collection}`)
  if (!Array.isArray(fields)) throw new Error('homepage_copy_migration_invalid_field_inventory')
  const inventory = fieldsByName(fields)
  const projection = [
    'id',
    'status',
    ...HOMEPAGE_COPY_FIELD_NAMES.filter((name) => inventory.has(name)),
  ]
  const record = await directus.request(
    'GET',
    `/items/${collection}?fields=${projection.join(',')}`
  )
  return { fields: { [collection]: fields }, records: { [collection]: record } }
}

export async function applyHomepageCopyMigrationPlan(
  directus,
  plan,
  { apply = false, recoverReviewedDefaults = false } = {}
) {
  if (!apply) return { fieldsCreated: 0, seeded: false }
  const permittedRecovery =
    recoverReviewedDefaults &&
    plan.issues.length === 1 &&
    plan.issues[0].code === 'homepage_copy_migration_seed_recovery_required'
  if (plan.issues.length && !permittedRecovery) {
    throw new Error(`homepage_copy_migration_blocked issue=${plan.issues[0].code}`)
  }
  let fieldsCreated = 0
  for (const definition of plan.schema.aliases) {
    await directus.request('POST', `/fields/${collection}`, definition)
  }
  for (const definition of plan.schema.fields) {
    await directus.request('POST', `/fields/${collection}`, definition)
    fieldsCreated++
  }
  const seed = plan.seed ?? (permittedRecovery ? plan.recoverySeed : null)
  if (seed) await directus.request('PATCH', `/items/${collection}`, seed)
  return { fieldsCreated, seeded: Boolean(seed) }
}
