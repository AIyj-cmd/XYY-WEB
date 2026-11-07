import {
  HOMEPAGE_COPY_ALIASES,
  HOMEPAGE_COPY_FIELD_NAMES,
} from '../../scripts/data/homepage-copy-fields.mjs'

export const migrationSnapshot = (fields: unknown[] = []) => ({
  fields: { homepage_content: fields },
  records: { homepage_content: { id: 1, status: 'published', key: 'main' } },
})

export const installedHomepageCopySchema = () => [
  ...HOMEPAGE_COPY_FIELD_NAMES.map((field) => ({ field })),
  ...HOMEPAGE_COPY_ALIASES.map((field) => ({ field: field.field })),
]

export const emptyHomepageCopyRecord = () =>
  Object.fromEntries(HOMEPAGE_COPY_FIELD_NAMES.map((field) => [field, null]))
