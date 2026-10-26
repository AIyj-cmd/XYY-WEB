import { dateUpdatedField } from './cms-field-builders.mjs'

export const CONTACT_NOTIFICATION_STATUSES = [
  { text: '待发送／人工重试', value: 'pending' },
  { text: '发送中', value: 'sending' },
  { text: '等待重试', value: 'retry_wait' },
  { text: '已发送', value: 'sent' },
  { text: '发送失败', value: 'failed' },
  { text: '结果未知，请先核实群消息', value: 'unknown' },
  { text: '通知已关闭', value: 'suppressed' },
]

const notificationTime = (field) => ({
  field,
  type: 'timestamp',
  schema: { is_nullable: true },
  meta: { interface: 'datetime', readonly: true, width: 'half' },
})

export const CONTACT_NOTIFICATION_LEAD_FIELDS = [
  { field: 'country_or_region', type: 'string', schema: { is_nullable: true } },
  {
    field: 'notification_status',
    type: 'string',
    schema: { default_value: 'pending', is_nullable: true },
    meta: {
      interface: 'select-dropdown',
      display: 'labels',
      options: { choices: CONTACT_NOTIFICATION_STATUSES },
      display_options: { choices: CONTACT_NOTIFICATION_STATUSES },
      note: '系统记录发送结果。需要重新发送时改为“待发送／人工重试”；结果未知时请先核实群消息，避免重复。历史空值不会自动发送。',
    },
  },
  {
    field: 'notification_attempts',
    type: 'integer',
    schema: { default_value: 0, is_nullable: true },
    meta: { readonly: true, width: 'half' },
  },
  notificationTime('notification_next_attempt_at'),
  {
    field: 'notification_last_error',
    type: 'string',
    schema: { is_nullable: true },
    meta: { readonly: true },
  },
  notificationTime('notification_sent_at'),
  notificationTime('notification_started_at'),
]

export const CONTACT_NOTIFICATION_SETTINGS_DEFINITION = {
  name: 'contact_notification_settings',
  icon: 'notifications_active',
  meta: {
    singleton: true,
    group: 'operations_content',
    note: '仅管理员管理企业微信群机器人通知；请勿向匿名用户或官网内容读取角色开放。',
  },
  fields: [
    {
      field: 'enabled',
      type: 'boolean',
      schema: { default_value: false, is_nullable: false },
      meta: { interface: 'boolean', special: ['cast-boolean'], width: 'half' },
    },
    {
      field: 'wecom_webhook',
      type: 'string',
      schema: { is_nullable: true },
      meta: {
        interface: 'input',
        options: { masked: true },
        note: '企业微信群机器人的完整 Webhook 地址，包含密钥；仅服务端通知进程读取。',
      },
    },
    {
      field: 'max_attempts',
      type: 'integer',
      schema: { default_value: 3, is_nullable: false },
      meta: {
        interface: 'input',
        width: 'half',
        required: true,
        validation: { _and: [{ max_attempts: { _gte: 1 } }, { max_attempts: { _lte: 5 } }] },
        validation_message: '最多发送次数必须为 1 到 5。',
        note: '包括首次发送；仅明确可重试的失败会自动重试。',
      },
    },
    dateUpdatedField(),
  ],
}
