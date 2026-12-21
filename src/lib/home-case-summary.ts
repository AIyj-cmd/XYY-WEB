import type { SiteLocale } from '@/i18n/routes'

const MAX_CARD_LENGTH: Record<SiteLocale, number> = {
  'zh-CN': 60,
  en: 140,
}

function firstParagraph(text: string): string {
  return (
    text
      .split(/\r?\n+/)
      .map((line) => line.replace(/\s+/g, ' ').trim())
      .find(Boolean) ?? ''
  )
}

function firstSentence(paragraph: string, locale: SiteLocale): string {
  const match =
    locale === 'en' ? paragraph.match(/^.+?[.!?](?=\s|$)/) : paragraph.match(/^.+?[。！？]/)
  return match ? match[0].trim() : paragraph
}

/**
 * Keeps homepage case cards to one CMS-derived sentence so full multi-paragraph
 * case studies live on modal/detail views without inflating homepage text volume.
 */
export function summarizeCaseCardText(text: string, locale: SiteLocale = 'zh-CN'): string {
  const paragraph = firstParagraph(text)
  if (!paragraph) return ''

  const sentence = firstSentence(paragraph, locale)
  const limit = MAX_CARD_LENGTH[locale]
  if (sentence.length <= limit) return sentence

  const slice = sentence.slice(0, limit)
  const clauseBreak =
    locale === 'en'
      ? Math.max(slice.lastIndexOf(', '), slice.lastIndexOf('; '))
      : Math.max(slice.lastIndexOf('，'), slice.lastIndexOf('；'))

  if (clauseBreak >= Math.floor(limit * 0.4)) {
    return `${slice.slice(0, clauseBreak).trimEnd()}${locale === 'en' ? '.' : '。'}`
  }

  if (locale === 'en') {
    const wordBreak = slice.lastIndexOf(' ')
    const stem = wordBreak > 0 ? slice.slice(0, wordBreak) : slice
    return `${stem.replace(/[,;:\s]+$/, '')}...`
  }

  return `${slice.slice(0, limit - 1).trimEnd()}…`
}
