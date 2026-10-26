export interface ContactLeadRecord {
  id: number
  status: 'new' | 'contacted' | 'closed' | 'invalid'
  name: string
  phone: string
  company?: string | null
  email?: string | null
  service?: string | null
  message: string
  source: 'website'
  country_or_region?: string | null
  notification_status?:
    'pending' | 'sending' | 'retry_wait' | 'sent' | 'failed' | 'unknown' | 'suppressed' | null
  notification_attempts?: number | null
  notification_next_attempt_at?: string | null
  notification_last_error?: string | null
  notification_sent_at?: string | null
  notification_started_at?: string | null
  date_created?: string
  date_updated?: string | null
}
