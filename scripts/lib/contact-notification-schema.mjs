import { CORE_CONTENT_COLLECTION_DEFINITIONS } from '../data/core-content-collection-definitions.mjs'
import {
  CONTACT_NOTIFICATION_LEAD_FIELDS,
  CONTACT_NOTIFICATION_SETTINGS_DEFINITION,
} from '../data/contact-notification-collection-definitions.mjs'
import { collectionTranslations, fieldTranslations } from '../data/cms-admin-translations.mjs'
import { metadataIncludes } from './cms-navigation-runtime.mjs'
import { assertOperationTarget } from './remote-target-policy.mjs'

const settingsName = CONTACT_NOTIFICATION_SETTINGS_DEFINITION.name
const definitions = [
  CORE_CONTENT_COLLECTION_DEFINITIONS.find(({ name }) => name === 'contact_leads'),
  CONTACT_NOTIFICATION_SETTINGS_DEFINITION,
]
const changedLeadFields = new Set([
  'phone',
  'service',
  ...CONTACT_NOTIFICATION_LEAD_FIELDS.map(({ field }) => field),
])

export function parseContactNotificationMigrationOptions(argv, env = process.env) {
  const options = { apply: false, target: '', environment: '', help: false }
  const seen = new Set()
  for (const argument of argv) {
    const [flag, ...parts] = argument.split('=')
    if (seen.has(flag)) throw new Error('contact_notifications_duplicate_argument')
    seen.add(flag)
    const value = parts.join('=')
    if (flag === '--apply' && !parts.length) options.apply = true
    else if (flag === '--help' && !parts.length) options.help = true
    else if (flag === '--target' && value) options.target = value
    else if (flag === '--confirm-environment' && value) options.environment = value
    else throw new Error('contact_notifications_invalid_arguments')
  }
  if (options.help) return options
  const baseUrl = assertOperationTarget(env.DIRECTUS_URL, 'directus_target')
  if (!env.DIRECTUS_TOKEN?.trim()) throw new Error('contact_notifications_admin_token_required')
  if (
    options.apply &&
    (options.target !== baseUrl ||
      !['local', 'ci', 'staging', 'production'].includes(options.environment) ||
      env.CONFIRM_CONTACT_NOTIFICATIONS !== `${options.target}:${options.environment}`)
  )
    throw new Error('contact_notifications_apply_requires_exact_target_environment_confirmation')
  return { ...options, baseUrl }
}

function singletonExists(value) {
  const rows = Array.isArray(value) ? value : value == null ? [] : [value]
  if (
    rows.length > 1 ||
    rows.some(
      (row) =>
        !row ||
        typeof row !== 'object' ||
        (row.id !== null &&
          !(typeof row.id === 'string' && row.id) &&
          !(Number.isInteger(row.id) && row.id > 0))
    )
  )
    throw new Error('contact_notifications_invalid_singleton')
  return rows.length === 1 && rows[0].id !== null
}

export async function readContactNotificationSnapshot(directus) {
  const collections = await directus.request('GET', '/collections', undefined, {
    requireData: true,
  })
  if (!Array.isArray(collections)) throw new Error('contact_notifications_invalid_collections')
  const fields = {}
  for (const { name } of definitions) {
    fields[name] = collections.some(({ collection }) => collection === name)
      ? await directus.request('GET', `/fields/${name}`, undefined, { requireData: true })
      : []
    if (!Array.isArray(fields[name])) throw new Error('contact_notifications_invalid_fields')
  }
  const exists = collections.some(({ collection }) => collection === settingsName)
  const hasSettings = exists
    ? singletonExists(
        await directus.request('GET', `/items/${settingsName}?fields=id`, undefined, {
          requireData: true,
        })
      )
    : false
  return { collections, fields, hasSettings }
}

function sameDefault(actual, desired) {
  if (typeof desired === 'number') return actual === desired || actual === String(desired)
  if (typeof desired === 'boolean')
    return actual === desired || actual === Number(desired) || actual === String(desired)
  return actual === desired
}

export function buildContactNotificationSchemaPlan(snapshot) {
  const operations = []
  const add = (method, path, body) => operations.push({ method, path, body })
  if (!snapshot.collections.some(({ collection }) => collection === 'operations_content'))
    add('POST', '/collections', {
      collection: 'operations_content',
      schema: null,
      meta: {
        icon: 'settings_suggest',
        translations: collectionTranslations('operations_content'),
      },
    })
  for (const definition of definitions) {
    const name = definition.name
    const existing = snapshot.collections.find(({ collection }) => collection === name)
    const meta = {
      icon: definition.icon,
      ...definition.meta,
      translations: collectionTranslations(name),
    }
    if (existing && Boolean(existing.meta?.singleton) !== Boolean(definition.meta.singleton))
      throw new Error(`contact_notifications_incompatible_singleton:${name}`)
    if (!existing) add('POST', '/collections', { collection: name, schema: { name }, meta })
    else if (!metadataIncludes(existing.meta, meta)) add('PATCH', `/collections/${name}`, { meta })
    const current = new Map(snapshot.fields[name].map((field) => [field.field, field]))
    for (const field of definition.fields) {
      if (existing && name === 'contact_leads' && !changedLeadFields.has(field.field)) continue
      const previous = current.get(field.field)
      if (previous && previous.type !== field.type)
        throw new Error(`contact_notifications_incompatible_field:${name}.${field.field}`)
      const desired = {
        ...field,
        schema: { ...field.schema },
        meta: {
          interface: 'input',
          display: 'raw',
          ...field.meta,
          translations: fieldTranslations(name, field.field),
        },
      }
      if (!previous) {
        const deferredDefault =
          existing && name === 'contact_leads' && 'default_value' in desired.schema
        const schema = { ...desired.schema }
        if (deferredDefault) delete schema.default_value
        add('POST', `/fields/${name}`, { ...desired, schema })
        // Setting the default after ADD COLUMN leaves historical rows NULL, outside the queue.
        if (deferredDefault)
          add('PATCH', `/fields/${name}/${field.field}`, {
            schema: { default_value: desired.schema.default_value },
          })
        continue
      }
      const schema = Object.fromEntries(
        Object.entries(desired.schema).filter(([key, value]) =>
          key === 'default_value'
            ? !sameDefault(previous.schema?.[key], value)
            : previous.schema?.[key] !== value
        )
      )
      const body = {
        ...(!metadataIncludes(previous.meta, desired.meta) && { meta: desired.meta }),
        ...(Object.keys(schema).length && { schema }),
      }
      if (Object.keys(body).length) add('PATCH', `/fields/${name}/${field.field}`, body)
    }
  }
  return { operations, initializeSettings: !snapshot.hasSettings }
}

export async function applyContactNotificationSchemaPlan(directus, plan, { apply = false } = {}) {
  if (!apply) return { applied: 0, initialized: false }
  for (const { method, path, body } of plan.operations) await directus.request(method, path, body)
  let initialized = false
  if (plan.initializeSettings) {
    const current = await directus.request('GET', `/items/${settingsName}?fields=id`, undefined, {
      requireData: true,
    })
    if (!singletonExists(current)) {
      await directus.request('PATCH', `/items/${settingsName}`, {
        id: 1,
        enabled: false,
        max_attempts: 3,
      })
      const seeded = await directus.request(
        'GET',
        `/items/${settingsName}?fields=id,enabled,max_attempts`,
        undefined,
        { requireData: true }
      )
      const row = Array.isArray(seeded) ? seeded[0] : seeded
      if (!singletonExists(seeded) || row.enabled !== false || row.max_attempts !== 3)
        throw new Error('contact_notifications_disabled_initialization_readback_failed')
      initialized = true
    }
  }
  const remaining = buildContactNotificationSchemaPlan(
    await readContactNotificationSnapshot(directus)
  )
  if (remaining.operations.length || remaining.initializeSettings)
    throw new Error('contact_notifications_readback_failed')
  return { applied: plan.operations.length, initialized, verified: true }
}
