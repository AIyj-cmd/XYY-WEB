import { resolveContactStorageConfig } from '../../../server/runtime-permissions.mjs'
import type { ContactLead } from './validation'

const failureMessage = '提交失败，请稍后重试或直接拨打客服热线'
const CONTACT_STORAGE_TIMEOUT_MS = 5_000

function logStorageFailure(reason: string, status?: number) {
  console.error(`[contact] ${reason}`, status ? { status } : {})
}

function storedLead(lead: ContactLead) {
  return {
    name: lead.name || '未填写',
    phone: lead.phone,
    company: lead.company,
    email: lead.email,
    service: lead.service,
    message: lead.message || '未填写',
    country_or_region: lead.countryOrRegion || '未填写',
    source: 'website',
    notification_status: 'pending',
    notification_attempts: 0,
  }
}

export async function storeContactLead(lead: ContactLead) {
  const config = resolveContactStorageConfig()
  if (!config) {
    logStorageFailure('CMS contact storage is not configured; lead rejected')
    return { error: failureMessage }
  }

  try {
    // Directus saves the enquiry and pending notification in the same item write.
    // A create-only token receives 204 because it cannot read the newly saved item.
    const response = await fetch(`${config.baseUrl}/items/contact_leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.token}`,
      },
      body: JSON.stringify(storedLead(lead)),
      redirect: 'error',
      signal: AbortSignal.timeout(CONTACT_STORAGE_TIMEOUT_MS),
    })

    if (response.status === 204) return { success: true as const }
    if (![200, 201].includes(response.status)) {
      logStorageFailure('CMS rejected lead', response.status)
      return { error: failureMessage }
    }
    const payload: unknown = await response.json()
    const record = payload as { data?: { id?: unknown }; errors?: unknown } | null
    const id = record?.data?.id
    if (
      !record ||
      record.errors !== undefined ||
      !(
        (typeof id === 'string' && id.trim()) ||
        (typeof id === 'number' && Number.isSafeInteger(id) && id > 0)
      )
    ) {
      logStorageFailure('CMS returned an invalid lead response')
      return { error: failureMessage }
    }
  } catch {
    logStorageFailure('CMS contact storage unavailable; save not confirmed')
    return { error: failureMessage }
  }

  return { success: true as const }
}
