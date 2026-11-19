import { describe, expect, it } from 'vitest'
import {
  ENGLISH_ASSURANCE_COPY,
  ENGLISH_PRODUCT_VIDEO_COPY,
  PRODUCT_SEQUENCE_LABELS,
} from '@/i18n/product'
import { PRODUCT_VIDEO_SECTIONS } from '@/data/product/video-sections'
import { englishClaim } from '@/i18n/claims'

describe('English product video localization', () => {
  it('keeps the complete eight-video sequence with valid English route targets', () => {
    expect(ENGLISH_PRODUCT_VIDEO_COPY).toHaveLength(8)
    expect(PRODUCT_VIDEO_SECTIONS.map(({ id }) => id)).toEqual([
      '01-overview',
      '02-returns',
      '03-refurbishment',
      '04-cross-border',
      '05-south-china',
      '06-east-china',
      '07-live-commerce',
      '08-b2b-stores',
    ])
    expect(PRODUCT_VIDEO_SECTIONS.every(({ src }) => src.endsWith('.mp4'))).toBe(true)
    expect(PRODUCT_VIDEO_SECTIONS.filter(({ poster }) => poster.endsWith('.webp'))).toHaveLength(6)
    expect(PRODUCT_VIDEO_SECTIONS.filter(({ poster }) => poster.endsWith('.jpg'))).toHaveLength(2)
    expect(ENGLISH_PRODUCT_VIDEO_COPY.map(({ href }) => href)).toEqual([
      '/en/apparel-fulfillment',
      '/en/returns-inspection',
      '/en/garment-care',
      '/en/cross-border-fulfillment',
      '/en/south-china-fulfillment',
      '/en/east-china-fulfillment',
      '/en/livestream-fulfillment',
      '/en/retail-distribution',
    ])
    expect(new Set(ENGLISH_PRODUCT_VIDEO_COPY.map(({ href }) => href)).size).toBe(8)
    for (const section of ENGLISH_PRODUCT_VIDEO_COPY) {
      expect(section.label).toMatch(/[A-Za-z]/)
      expect(section.headingPrefix).toMatch(/[A-Za-z]/)
      expect(section.description).toMatch(/[A-Za-z]/)
      expect(section.highlights).toHaveLength(3)
    }
    expect(JSON.stringify(ENGLISH_PRODUCT_VIDEO_COPY)).not.toMatch(/[\u3400-\u9fff]/)
  })

  it('uses approved values for assurance figures and English accessible navigation labels', () => {
    expect(ENGLISH_ASSURANCE_COPY.inventory.value).toBe(
      englishClaim('inventoryAccuracy', 'product')
    )
    expect(ENGLISH_ASSURANCE_COPY.pickup.note).toContain(englishClaim('shippingSla', 'product'))
    expect(ENGLISH_ASSURANCE_COPY.pickup.note).toContain('eligible outbound orders')
    expect(ENGLISH_ASSURANCE_COPY.checkpoints).toHaveLength(3)
    expect(PRODUCT_SEQUENCE_LABELS.en).toEqual({
      navigation: 'Service section navigation',
      previous: 'Previous section',
      next: 'Next section',
    })
  })
})
