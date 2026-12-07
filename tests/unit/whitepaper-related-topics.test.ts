import { describe, expect, it } from 'vitest'

import { getWhitepapers } from '@/data/whitepapers'
import { getWhitepaperRelatedNotes } from '@/data/whitepapers/related'
import { expectedRelatedTopics } from './helpers/whitepaper-related-topics'

const implementedTargets = new Set([
  '/cases',
  '/huadong-xiefu-yuncang',
  '/kuajing-yuncang',
  '/tuihuo-zhijian',
  '/#svc-logistics-cloud',
  '/xiefu-yuncang',
  '/#dp-yundao-platform',
  '/zhibo-cangpei',
])

describe('whitepaper editorial link topics', () => {
  it('maps each reviewed section to one unique, implemented and relevant target', () => {
    for (const article of getWhitepapers()) {
      const notes = getWhitepaperRelatedNotes(article.issue)
      expect(notes.length).toBeGreaterThan(0)
      expect(notes.map(({ sectionTitle, href }) => [sectionTitle, href])).toEqual(
        expectedRelatedTopics[article.issue]
      )
      expect(notes.every((note) => implementedTargets.has(note.href))).toBe(true)
      expect(notes.every((note) => note.label.length > 0)).toBe(true)
      expect(
        notes.every((note) => article.sections.some(({ title }) => title === note.sectionTitle))
      ).toBe(true)
      expect(new Set(notes.map((note) => `${note.sectionTitle}:${note.href}`)).size).toBe(
        notes.length
      )
    }
  })
})
