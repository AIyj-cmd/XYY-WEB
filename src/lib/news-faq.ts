import type { FaqItem } from './directus-types'

const FAQ_SECTION_HEADING =
  /\bFAQs?\b|frequently asked questions|common questions|常见问题|高频问题|问题解答|问答/i
const QUESTION_PREFIX = /^Q\s*\d{1,2}\s*(?:[:：.、\-—]\s*|\s+)/i

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  ldquo: '“',
  rdquo: '”',
}

function decodeHtmlEntities(text: string): string {
  return text.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (match, dec, hex, name) => {
    if (dec) {
      const code = Number.parseInt(dec, 10)
      return Number.isSafeInteger(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : match
    }
    if (hex) {
      const code = Number.parseInt(hex, 16)
      return Number.isSafeInteger(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : match
    }
    return NAMED_ENTITIES[String(name).toLowerCase()] ?? match
  })
}

function htmlToPlainText(fragment: string): string {
  const withBreaks = fragment
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|li|blockquote|tr|div)>/gi, '\n')
    .replace(/<[^>]+>/g, '')

  return decodeHtmlEntities(withBreaks)
    .split('\n')
    .map((line) => line.replace(/[ \t\f\v]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
}

function cleanQuestionHeading(rawHtml: string): string {
  return htmlToPlainText(rawHtml).replace(/\n+/g, ' ').replace(QUESTION_PREFIX, '').trim()
}

export function normalizeNewsFaqs(faqs: FaqItem[]): FaqItem[] {
  return faqs.map((item) => ({
    ...item,
    q: item.q.replaceAll('行业动态', '鞋服仓配百科'),
    a: item.a.replaceAll('行业动态', '鞋服仓配百科'),
  }))
}

export function extractArticleFaqs(sanitizedHtml: string): FaqItem[] {
  if (!sanitizedHtml) return []

  const h2Matches = [...sanitizedHtml.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)]
  if (!h2Matches.length) return []

  const results: FaqItem[] = []
  const seen = new Set<string>()

  for (let i = 0; i < h2Matches.length; i += 1) {
    const match = h2Matches[i]
    const headingText = htmlToPlainText(match[1]).replace(/\n+/g, ' ').trim()
    if (!FAQ_SECTION_HEADING.test(headingText)) continue

    const sectionStart = (match.index ?? 0) + match[0].length
    const nextH2Index = h2Matches[i + 1]?.index ?? sanitizedHtml.length
    const sectionHtml = sanitizedHtml.slice(sectionStart, nextH2Index)

    const h3Matches = [...sectionHtml.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi)]
    for (let j = 0; j < h3Matches.length; j += 1) {
      const qMatch = h3Matches[j]
      const q = cleanQuestionHeading(qMatch[1])
      if (q.length < 2 || seen.has(q)) continue

      const answerStart = (qMatch.index ?? 0) + qMatch[0].length
      const nextH3Index = h3Matches[j + 1]?.index ?? sectionHtml.length
      const rawAnswerSlice = sectionHtml.slice(answerStart, nextH3Index)
      const boundary = rawAnswerSlice.search(/<(?:h[1-6]|hr)\b/i)
      const answerHtml = boundary >= 0 ? rawAnswerSlice.slice(0, boundary) : rawAnswerSlice
      const a = htmlToPlainText(answerHtml)
      if (a.length < 2) continue

      seen.add(q)
      results.push({ q, a })
    }
  }

  return results
}
