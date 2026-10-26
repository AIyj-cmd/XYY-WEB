#!/usr/bin/env node
import { setTimeout as wait } from 'node:timers/promises'
import { createContactNotificationWorker } from '../server/contact-notifications.mjs'

// Production injects a dedicated worker environment. Do not load website secrets implicitly.
let stopping = false
process.once('SIGTERM', () => {
  stopping = true
})
process.once('SIGINT', () => {
  stopping = true
})

try {
  if (process.env.CONTACT_NOTIFICATION_LOCK_HELD !== '1') {
    throw Object.assign(new Error('NOTIFICATION_WORKER_LOCK_REQUIRED'), {
      code: 'NOTIFICATION_WORKER_LOCK_REQUIRED',
    })
  }
  const worker = createContactNotificationWorker({ shouldStop: () => stopping })
  const recovered = await worker.recoverSending()
  console.log(`[contact-notifications] started; recovered_unknown=${recovered}`)
  do {
    const result = await worker.runOnce()
    if (result.processed) console.log(`[contact-notifications] processed=${result.processed}`)
    if (process.argv.includes('--once')) break
    if (!stopping) await wait(5000)
  } while (!stopping)
} catch (error) {
  // Only our constant error codes are allowed in process logs, never upstream messages or URLs.
  const code =
    typeof error?.code === 'string' && /^[A-Z][A-Z0-9_]{1,80}$/.test(error.code)
      ? error.code
      : 'NOTIFICATION_WORKER_FAILED'
  console.error(`[contact-notifications] ${code}`)
  process.exitCode = 1
}
