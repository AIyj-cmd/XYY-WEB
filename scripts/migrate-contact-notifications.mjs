#!/usr/bin/env node

import { createDirectusAdminClient } from './lib/directus-admin.mjs'
import {
  applyContactNotificationSchemaPlan,
  buildContactNotificationSchemaPlan,
  parseContactNotificationMigrationOptions,
  readContactNotificationSnapshot,
} from './lib/contact-notification-schema.mjs'

try {
  const options = parseContactNotificationMigrationOptions(process.argv.slice(2))
  if (options.help) {
    console.log(`Usage: node scripts/migrate-contact-notifications.mjs [--apply --target=URL --confirm-environment=ENV]
Default: read-only preview. DIRECTUS_URL and DIRECTUS_TOKEN are required.
Apply also requires CONFIRM_CONTACT_NOTIFICATIONS=<exact target>:<environment>.
Environment: local, ci, staging, production. No permissions are changed.
Historical contact rows retain NULL notification status and are not queued.`)
  } else {
    const directus = createDirectusAdminClient({
      baseUrl: options.baseUrl,
      token: process.env.DIRECTUS_TOKEN,
    })
    const plan = buildContactNotificationSchemaPlan(await readContactNotificationSnapshot(directus))
    console.log(
      JSON.stringify(
        {
          mode: options.apply ? 'apply' : 'dry-run',
          target: options.baseUrl,
          operations: plan.operations.map(({ method, path, body }) => ({
            method,
            path,
            field: body.field,
          })),
          initializeDisabledSettings: plan.initializeSettings,
          permissionRequirements: {
            anonymousAndContentReader:
              'No access to contact_leads or contact_notification_settings.',
            formWriter: 'Create contact_leads only, with explicit allowed submission fields.',
            notificationWorker:
              'Read contact_leads; update notification fields only; read contact_notification_settings only.',
            cmsAdministrators:
              'Manage private notification settings and inspect/retry contact leads.',
          },
        },
        null,
        2
      )
    )
    if (options.apply)
      console.log(
        JSON.stringify(await applyContactNotificationSchemaPlan(directus, plan, { apply: true }))
      )
  }
} catch (error) {
  if (
    error instanceof Error &&
    /^(contact_notifications_|directus_target_)[a-z_:.]+$/.test(error.message)
  )
    console.error(error.message)
  console.error(
    'contact_notifications_migration_failed; verify arguments, target, schema and readback; partial schema changes may exist after apply'
  )
  process.exitCode = 1
}
