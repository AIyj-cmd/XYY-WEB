export interface PublicationIssue {
  issue: number
  title: string
  season: string
  summary: string
  cover: string
  pdf: string
  date: string
  isLatest: boolean
}

export type PublicationRecord = Pick<PublicationIssue, 'issue' | 'summary'> &
  Partial<Pick<PublicationIssue, 'title' | 'season' | 'date' | 'isLatest'>>

export function publicationFromRecord({
  issue,
  title,
  season = '',
  summary,
  date = '',
  isLatest = false,
}: PublicationRecord): PublicationIssue {
  const series = issue <= 5 ? '森林双月刊' : '森林期刊'
  return {
    issue,
    title: title ?? `${series}·第${issue}期`,
    season,
    summary,
    cover: `/senlinqikan/covers/${issue}.jpg`,
    pdf: `/senlinqikan/pdf/${issue}.pdf`,
    date,
    isLatest,
  }
}
