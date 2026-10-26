import { setTimeout as wait } from 'node:timers/promises'
import {
  createNotificationClient,
  hasNotificationLeadData,
  notificationError,
} from './contact-notifications/client.mjs'
import {
  contactNotificationMessage,
  sendWecomNotification,
  validateWecomWebhook,
} from './contact-notifications/message.mjs'

export const NOTIFICATION_SEND_INTERVAL_MS = 3100

/**
 * @param {{
 *   env?: Record<string, string | undefined>, fetchImpl?: typeof fetch,
 *   now?: () => number, sleep?: (delay: number) => Promise<void>, shouldStop?: () => boolean
 * }} options
 */
export function createContactNotificationWorker({
  env = process.env,
  fetchImpl = fetch,
  now = Date.now,
  sleep = wait,
  shouldStop = () => false,
} = {}) {
  const client = createNotificationClient(env, fetchImpl)
  let nextSendAt = 0
  let running = false

  async function recoverSending() {
    let recovered = 0
    // Only call during startup under the host's exclusive worker lock.
    while (true) {
      const rows = await client.list({ notification_status: { _eq: 'sending' } }, 50)
      for (const row of rows) {
        await client.update(row.id, {
          notification_status: 'unknown',
          notification_last_error: 'WORKER_INTERRUPTED_DELIVERY_UNKNOWN',
          notification_next_attempt_at: null,
        })
        recovered += 1
      }
      if (rows.length < 50) return recovered
    }
  }

  async function processLead(candidate) {
    const delay = Math.max(0, nextSendAt - now())
    if (delay) await sleep(delay)
    if (shouldStop()) return false
    // Reread in case an operator changed the row since the batch was selected.
    const lead = await client.read(candidate.id)
    if (!['pending', 'retry_wait'].includes(lead.notification_status)) return false
    // Resolve the current destination after throttling, not from an old batch snapshot.
    const settings = await client.settings()
    if (!settings.enabled) {
      await client.update(lead.id, {
        notification_status: 'suppressed',
        notification_last_error: 'NOTIFICATIONS_DISABLED',
        notification_next_attempt_at: null,
      })
      return true
    }
    if (!hasNotificationLeadData(lead)) {
      await client.update(lead.id, {
        notification_status: 'failed',
        notification_last_error: 'NOTIFICATION_LEAD_DATA_INVALID',
        notification_next_attempt_at: null,
      })
      return true
    }
    let webhook
    try {
      webhook = validateWecomWebhook(settings.wecom_webhook)
    } catch {
      await client.update(lead.id, {
        notification_status: 'failed',
        notification_last_error: 'WECOM_WEBHOOK_INVALID',
        notification_next_attempt_at: null,
      })
      return true
    }
    if (
      lead.notification_status === 'retry_wait' &&
      Date.parse(lead.notification_next_attempt_at) > now()
    )
      return false
    // An explicit CMS change back to pending starts a new operator-requested attempt cycle.
    const previousAttempts = lead.notification_status === 'pending' ? 0 : lead.notification_attempts
    if (!Number.isInteger(previousAttempts) || previousAttempts < 0)
      throw notificationError('NOTIFICATION_ATTEMPTS_INVALID')
    if (previousAttempts >= settings.max_attempts) {
      await client.update(lead.id, {
        notification_status: 'failed',
        notification_last_error: 'RETRY_LIMIT_REACHED',
      })
      return true
    }
    const message = contactNotificationMessage(lead, env)
    if (shouldStop()) return false
    const attempt = previousAttempts + 1
    await client.update(lead.id, {
      notification_status: 'sending',
      notification_attempts: attempt,
      notification_started_at: new Date(now()).toISOString(),
      notification_last_error: null,
      notification_next_attempt_at: null,
      notification_sent_at: null,
    })
    const result = await sendWecomNotification(webhook, message, fetchImpl)
    nextSendAt = now() + NOTIFICATION_SEND_INTERVAL_MS
    const retry = result.status === 'retry_wait' && attempt < settings.max_attempts
    await client.update(lead.id, {
      notification_status: result.status === 'retry_wait' && !retry ? 'failed' : result.status,
      notification_last_error:
        result.status === 'retry_wait' && !retry ? 'RETRY_LIMIT_REACHED' : result.code,
      notification_sent_at: result.status === 'sent' ? new Date(now()).toISOString() : null,
      notification_next_attempt_at: retry
        ? new Date(now() + 60_000 * 2 ** (attempt - 1)).toISOString()
        : null,
    })
    return true
  }

  async function runOnce() {
    if (running) throw notificationError('NOTIFICATION_WORKER_ALREADY_RUNNING')
    running = true
    try {
      const settings = await client.settings()
      const statuses = settings.enabled
        ? {
            _or: [
              { notification_status: { _eq: 'pending' } },
              {
                _and: [
                  { notification_status: { _eq: 'retry_wait' } },
                  { notification_next_attempt_at: { _lte: new Date(now()).toISOString() } },
                ],
              },
            ],
          }
        : { notification_status: { _in: ['pending', 'retry_wait'] } }
      const rows = await client.list(statuses)
      let processed = 0
      for (const row of rows) {
        if (shouldStop()) break
        if (await processLead(row)) processed += 1
      }
      return { processed, enabled: settings.enabled }
    } finally {
      running = false
    }
  }
  return { recoverSending, runOnce }
}
