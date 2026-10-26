import { collectionTranslations, fieldTranslations } from '../data/cms-admin-translations.mjs'
import { CMS_LEGACY_FIELD_ALLOWLIST } from '../../config/cms-contract.mjs'
import { assertCollectionSnapshot } from './cms-contract-runtime.mjs'
import { verifyLegacyCollection } from './cms-legacy-collection-verification.mjs'
import { createCmsNavigationRuntime, metadataIncludes } from './cms-navigation-runtime.mjs'
import { createCmsSeedRuntime } from './cms-seed-runtime.mjs'

export function createCmsSetupRuntime(directus) {
  const seedRuntime = createCmsSeedRuntime(directus)
  const createNavigationGroup = createCmsNavigationRuntime(directus)
  async function createMissingAliases(name, aliases, existingFields) {
    for (const definition of aliases) {
      if (existingFields.has(definition.field)) continue
      const translations = fieldTranslations(name, definition.field)
      await directus.request('POST', `/fields/${name}`, {
        field: definition.field,
        type: 'alias',
        schema: null,
        meta: { ...definition.meta, ...(translations && { translations }) },
      })
      existingFields.add(definition.field)
    }
  }

  async function createCollection({
    name,
    icon = 'database',
    meta = {},
    fields = /** @type {any[]} */ ([]),
    relations = /** @type {any[]} */ ([]),
    aliases = /** @type {any[]} */ ([]),
    lifecycle = 'active',
    identity = { fields: /** @type {string[]} */ ([]) },
    seedPolicy = 'never',
  }) {
    console.log(`\n[collection] ${name}`)
    const collections = await directus.request('GET', '/collections')
    const existingCollection = collections.find((collection) => collection.collection === name)
    const exists = Boolean(existingCollection)
    const translations = collectionTranslations(name)
    const collectionMeta = { icon, ...meta, ...(translations && { translations }) }
    if (lifecycle === 'legacy') {
      if (!exists) {
        console.log(`  preserving absent legacy collection ${name}`)
        return { status: 'legacy_missing' }
      }
      return verifyLegacyCollection(
        directus,
        { name, meta, fields, relations, identity, lifecycle, seedPolicy },
        existingCollection
      )
    }
    const existingFieldRecords = exists ? await directus.request('GET', `/fields/${name}`) : []
    if (
      name === 'contact_leads' &&
      exists &&
      !existingFieldRecords.some(({ field }) => field === 'notification_status')
    )
      throw new Error(
        'migration_required:contact_notifications; run migrate-contact-notifications.mjs first'
      )
    if (!exists) {
      await directus.request('POST', '/collections', {
        collection: name,
        schema: { name },
        meta: collectionMeta,
      })
    } else {
      assertCollectionSnapshot(
        { name, meta, fields: [], relations: [], identity, lifecycle, seedPolicy },
        { collection: existingCollection, fields: [], relations: [], records: [] },
        { validateLegacyAllowlist: false }
      )
      if (!metadataIncludes(existingCollection.meta, collectionMeta)) {
        await directus.request('PATCH', `/collections/${name}`, { meta: collectionMeta })
      }
    }

    const existingFields = new Map(existingFieldRecords.map((field) => [field.field, field]))
    const groupAliases = aliases.filter((definition) => definition.meta?.special?.includes('group'))
    await createMissingAliases(name, groupAliases, new Set(existingFields.keys()))
    let existingItems

    for (const definition of fields) {
      const { field, type, meta: fieldMeta = {}, schema = {} } = definition
      const translations = fieldTranslations(name, field)
      const desiredMeta = { ...fieldMeta, ...(translations && { translations }) }
      if (existingFields.has(field)) {
        assertCollectionSnapshot(
          {
            name,
            meta,
            fields: [definition],
            relations: [],
            identity: { fields: [] },
            lifecycle,
            seedPolicy,
          },
          {
            collection: existingCollection,
            fields: [existingFields.get(field)],
            relations: [],
            records: [],
          },
          { validateLegacyAllowlist: false }
        )
        if (!metadataIncludes(existingFields.get(field)?.meta, desiredMeta)) {
          await directus.request('PATCH', `/fields/${name}/${field}`, { meta: desiredMeta })
        }
        continue
      }
      if (exists && identity.fields.includes(field) && fieldMeta.required && schema.is_unique) {
        existingItems ??= await directus.request('GET', `/items/${name}?limit=1`)
        const populated = Array.isArray(existingItems)
          ? existingItems.length > 0
          : Boolean(existingItems && Object.keys(existingItems).length)
        if (populated) {
          throw new Error(
            `migration_required:missing_identity_field collection=${name} field=${field}`
          )
        }
      }
      await directus.request('POST', `/fields/${name}`, {
        field,
        type,
        schema,
        meta: {
          interface: 'input',
          display: 'raw',
          ...fieldMeta,
          ...(translations && { translations }),
        },
      })
    }

    const collectionFields = relations.length
      ? await directus.request('GET', `/fields/${name}`)
      : []
    const existingRelations = exists ? await directus.request('GET', `/relations/${name}`) : []
    for (const relation of relations) {
      const existingRelation = existingRelations.find(({ field }) => field === relation.field)
      if (existingRelation) {
        assertCollectionSnapshot(
          {
            name,
            meta,
            fields: [],
            relations: [relation],
            identity: { fields: [] },
            lifecycle,
            seedPolicy,
          },
          {
            collection: existingCollection,
            fields: [],
            relations: [existingRelation],
            records: [],
          },
          { validateLegacyAllowlist: false }
        )
        continue
      }

      const relationField = collectionFields.find(({ field }) => field === relation.field)
      const incompatibleLegacyFileField =
        relation.related_collection === 'directus_files' &&
        relationField?.schema?.data_type &&
        relationField.schema.data_type !== 'uuid'
      const legacyAllowed = CMS_LEGACY_FIELD_ALLOWLIST.some(
        (entry) => entry.collection === name && entry.field === relation.field
      )
      if (incompatibleLegacyFileField && legacyAllowed) {
        console.warn(
          `  keeping legacy path field ${name}.${relation.field} without a directus_files foreign key`
        )
        continue
      }
      if (incompatibleLegacyFileField) {
        throw new Error(
          `migration_required:relation_type collection=${name} field=${relation.field}`
        )
      }
      await directus.request('POST', '/relations', relation)
    }

    if (aliases.length) {
      const fieldsAfterRelations = new Set(
        (await directus.request('GET', `/fields/${name}`)).map(({ field }) => field)
      )
      await createMissingAliases(
        name,
        aliases.filter((definition) => !groupAliases.includes(definition)),
        fieldsAfterRelations
      )
    }
  }

  return { createNavigationGroup, createCollection, ...seedRuntime }
}
