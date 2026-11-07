#!/usr/bin/env node

import { createDirectusAdminClient } from './lib/directus-admin.mjs'
import {
  applyHomepageCopyMigrationPlan,
  buildHomepageCopyMigrationPlan,
  readHomepageCopyMigrationSnapshot,
} from './lib/homepage-copy-migration.mjs'

const baseUrl = (process.env.DIRECTUS_URL || '').replace(/\/+$/, '')
const token = process.env.DIRECTUS_TOKEN || ''
const apply = process.argv.includes('--apply')
const recoverReviewedDefaults = process.argv.includes('--recover-reviewed-defaults')
const target = process.argv.find((arg) => arg.startsWith('--target='))?.slice(9)
const environment = process.argv.find((arg) => arg.startsWith('--confirm-environment='))?.slice(22)

if (!baseUrl || !token) throw new Error('DIRECTUS_URL and DIRECTUS_TOKEN are required')
if (
  apply &&
  (!target ||
    target !== baseUrl ||
    !environment ||
    process.env.CONFIRM_HOMEPAGE_COPY_MIGRATION !== `${target}:${environment}`)
) {
  throw new Error('apply_requires_exact_target_environment_and_confirmation')
}
if (
  recoverReviewedDefaults &&
  (!apply ||
    process.env.CONFIRM_HOMEPAGE_COPY_RECOVERY !== `${target}:${environment}:reviewed-defaults`)
) {
  throw new Error('recover_reviewed_defaults_requires_apply_and_exact_confirmation')
}

const directus = createDirectusAdminClient({ baseUrl, token })
const before = await readHomepageCopyMigrationSnapshot(directus)
const plan = buildHomepageCopyMigrationPlan(before)
const allowedRecovery =
  recoverReviewedDefaults &&
  plan.issues.length === 1 &&
  plan.issues[0].code === 'homepage_copy_migration_seed_recovery_required'
console.log(
  JSON.stringify({
    mode: apply ? 'apply' : 'dry-run',
    target: directus.endpointLabel,
    issues: plan.issues,
    groupsToCreate: plan.schema.aliases.map(({ field }) => field),
    fieldsToCreate: plan.schema.fields.map(({ field }) => field),
    initializeReviewedDefaults: Boolean(plan.seed),
    recoveryReviewedDefaultsAvailable: Boolean(plan.recoverySeed),
    alreadyConfigured: plan.alreadyConfigured,
  })
)
if (plan.issues.length && !allowedRecovery) process.exitCode = 1
else if (!apply) process.exit(0)

if ((!plan.issues.length || allowedRecovery) && apply) {
  const result = await applyHomepageCopyMigrationPlan(directus, plan, {
    apply: true,
    recoverReviewedDefaults,
  })
  const after = await readHomepageCopyMigrationSnapshot(directus)
  const verify = buildHomepageCopyMigrationPlan(after)
  if (
    verify.schema.aliases.length ||
    verify.schema.fields.length ||
    verify.seed ||
    verify.recoverySeed ||
    verify.issues.length
  )
    throw new Error('homepage_copy_migration_readback_failed')
  console.log(JSON.stringify({ mode: 'apply', ...result, verified: true }))
}
