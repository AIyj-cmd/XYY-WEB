import { parseNewsPublicationTime } from './news-publication-time'

type NewsDateSource = {
  published_at?: string | null
  date_updated?: string | null
}

function validDate(value: string | null | undefined) {
  const timestamp = parseNewsPublicationTime(value)
  return timestamp === null ? null : timestamp
}

/** Uses Directus' actual update time only when it is a credible post-publication timestamp. */
export function newsSitemapLastmod(article: NewsDateSource) {
  const published = validDate(article.published_at)
  const updated = validDate(article.date_updated)
  const timestamp =
    updated !== null && (published === null || updated >= published) ? updated : published
  return timestamp === null ? null : new Date(timestamp).toISOString().slice(0, 10)
}
