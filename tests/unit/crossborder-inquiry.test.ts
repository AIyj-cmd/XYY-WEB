import { describe, expect, it } from 'vitest'
import { validateCrossborderLead } from '@/lib/contact/crossborder-lead'
import { isValidEmailOrWhatsApp, parseCrossborderQuery } from '@/lib/crossborder-inquiry'
import {
  CROSSBORDER_ENGLISH_CONTENT,
  CROSSBORDER_ENGLISH_FAQS,
} from '@/i18n/service-translations-crossborder'
import { CROSSBORDER_STORY } from '@/i18n/crossborder-story'

describe('cross-border English localization & spelling', () => {
  it('removes domestic framing, EMS emphasis, and British spellings in English cross-border copy', () => {
    const combined = JSON.stringify({
      content: CROSSBORDER_ENGLISH_CONTENT,
      faqs: CROSSBORDER_ENGLISH_FAQS,
      story: CROSSBORDER_STORY.en,
    })
    expect(combined).not.toMatch(/\bdomestic\b/i)
    expect(combined).not.toMatch(/\b(fulfilment|relabelling|labelling|enquiries)\b/i)
    expect(combined).not.toMatch(/\bEMS\b/)
    expect(combined).toContain('China-Based Apparel Fulfillment & Export Prep')
    expect(combined).toContain('Shopify, TikTok Shop, Amazon FBA, WooCommerce')
    expect(combined).toContain(
      'Dedicated DDP Direct Lines (e.g., YunExpress, 4PX) & Express Carriers'
    )
  })
})

describe('cross-border inquiry query parsing', () => {
  it('maps external comparison query parameters to form fields and summary', () => {
    const prefill = parseCrossborderQuery('?category=apparel&orders=1500&dest=US&platform=shopify')
    expect(prefill).toEqual({
      platform: 'Shopify',
      category: 'Apparel',
      monthlyOrders: '1500',
      destination: 'United States (US)',
      summaryItems: ['Shopify', 'Apparel', '1500 orders/mo', 'United States (US)'],
      hasPrefill: true,
    })
  })

  it('supports aliases, custom destination markets, and ignores empty queries', () => {
    expect(parseCrossborderQuery('').hasPrefill).toBe(false)
    expect(
      parseCrossborderQuery('?channel=tiktok-shop&product=footwear&volume=3000&market=Germany')
    ).toMatchObject({
      platform: 'TikTok Shop',
      category: 'Footwear',
      monthlyOrders: '3000',
      destination: 'Germany',
      hasPrefill: true,
    })
  })

  it('preserves parameter priority, display order and custom values across query spellings', () => {
    for (const platform of ['tiktok', 'tiktok-shop', 'tiktok_shop', 'tiktokshop', 'tiktok shop']) {
      for (const category of ['streetwear', 'activewear', 'sportswear']) {
        for (const destination of ['uk', 'gb', 'united kingdom', 'united-kingdom', 'New Market']) {
          const entries = [
            ['platform', '  '],
            ['store', 'other'],
            ['channel', platform.toUpperCase()],
            ['product', category],
            ['market', destination],
            ['volume', '150'],
            ['notes', 'Follow up'],
          ]
          const market = destination === 'New Market' ? destination : 'United Kingdom (UK)'
          for (const pairs of [entries, [...entries].reverse()]) {
            expect(parseCrossborderQuery(new URLSearchParams(pairs))).toEqual({
              platform: 'TikTok Shop',
              category: 'Activewear / Streetwear',
              monthlyOrders: '150',
              destination: market,
              notes: 'Follow up',
              summaryItems: ['TikTok Shop', 'Activewear / Streetwear', '150 orders/mo', market],
              hasPrefill: true,
            })
          }
        }
      }
    }
  })

  it('validates email or international WhatsApp numbers accurately', () => {
    expect(isValidEmailOrWhatsApp('buyer@brand.co')).toBe(true)
    expect(isValidEmailOrWhatsApp('+1 (415) 555-0199')).toBe(true)
    expect(isValidEmailOrWhatsApp('+44 7700 900123')).toBe(true)
    expect(isValidEmailOrWhatsApp('not-a-contact')).toBe(false)
  })
})

describe('cross-border embedded inquiry API validation', () => {
  it('accepts email leads and WhatsApp leads while mapping service and destination cleanly', () => {
    const emailResult = validateCrossborderLead({
      leadSource: 'website_crossborder_en',
      website: '',
      formToken: 'v1.1700000000000.0123456789abcdef.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      privacyConsent: 'true',
      name: 'Alex Morgan',
      contact: 'alex@label.co',
      platform: 'Shopify',
      category: 'Apparel',
      monthlyOrders: '1500',
      destination: 'United States (US)',
      notes: 'Need FNSKU relabeling and DDP direct line.',
    })
    expect('lead' in emailResult).toBe(true)
    if ('lead' in emailResult && emailResult.lead) {
      expect(emailResult.lead).toMatchObject({
        name: 'Alex Morgan',
        email: 'alex@label.co',
        phone: '',
        service: '跨境云仓',
        countryOrRegion: 'United States (US)',
      })
      expect(emailResult.lead.message).toContain('Target Platform: Shopify')
    }

    const waResult = validateCrossborderLead({
      leadSource: 'website_crossborder_en',
      website: '',
      privacyConsent: 'true',
      name: 'Jamie Lee',
      contact: '+44 7700 900123',
      platform: 'TikTok Shop',
      category: 'Footwear',
      monthlyOrders: '2500',
      destination: 'United Kingdom (UK)',
      notes: '',
    })
    expect('lead' in waResult).toBe(true)
    if ('lead' in waResult && waResult.lead) {
      expect(waResult.lead.email).toBeNull()
      expect(waResult.lead.phone).toBe('+44 7700 900123')
    }
  })

  it('triggers honeypot silently and rejects missing consent, invalid contact, or unknown keys', () => {
    expect(
      validateCrossborderLead({
        leadSource: 'website_crossborder_en',
        website: 'https://spam.example',
      })
    ).toEqual({ honeypot: true })
    expect(
      validateCrossborderLead({
        leadSource: 'website_crossborder_en',
        name: 'Alex',
        contact: 'alex@label.co',
        privacyConsent: '',
      })
    ).toHaveProperty('error')
    expect(
      validateCrossborderLead({
        leadSource: 'website_crossborder_en',
        name: 'Alex',
        contact: 'invalid-handle',
        privacyConsent: 'true',
      })
    ).toHaveProperty('error')
    expect(
      validateCrossborderLead({
        leadSource: 'website_crossborder_en',
        name: 'Alex',
        contact: 'alex@label.co',
        privacyConsent: 'true',
        extraField: 'nope',
      })
    ).toHaveProperty('error')
  })
})
