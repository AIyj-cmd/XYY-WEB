import { describe, expect, it } from 'vitest'

import { CMS_COLLECTION_DEFINITIONS } from '../../scripts/data/cms-collection-definitions.mjs'

describe('contact service CMS field', () => {
  it('offers all eight current services and retains Chinese labels for legacy codes', () => {
    const contactLeads = CMS_COLLECTION_DEFINITIONS.find(({ name }) => name === 'contact_leads')
    const service = contactLeads?.fields.find(({ field }) => field === 'service')
    const currentChoices = [
      '鞋服云仓',
      '退货质检',
      '后整修复',
      '跨境云仓',
      '华南鞋服云仓',
      '华东鞋服云仓',
      '直播电商仓配',
      'B2B门店仓配',
    ].map((value) => ({ text: value, value }))
    const legacyChoices = [
      { text: '鞋服云仓', value: 'cloud-warehouse' },
      { text: '后整质检修复', value: 'quality-inspection' },
      { text: '物流云', value: 'logistics-cloud' },
      { text: '全链路解决方案', value: 'all' },
      { text: '其他', value: 'other' },
    ]
    const choices = [...currentChoices, ...legacyChoices]

    expect(service?.meta).toMatchObject({
      interface: 'select-dropdown',
      display: 'labels',
      options: { choices, allowOther: true },
      display_options: { choices },
    })
  })
})
