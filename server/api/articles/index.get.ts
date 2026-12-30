import type { ArticleSummary } from '~~/shared/types/records'

export default defineEventHandler(async (event): Promise<ArticleSummary[]> => {
  if (isPreviewRequest(event)) return []
  const database = publicDatabase(event)
  const latest = getQuery(event).latest === 'true'
  const results: ArticleSummary[] = []
  const pageSize = latest ? 3 : 1000
  while (true) {
    const { data, error } = await database.from('articles')
      .select('id,title,content,updated_at').eq('published', true)
      .order('updated_at', { ascending: false }).order('id', { ascending: false })
      .range(results.length, results.length + pageSize - 1)
    if (error) throw databaseError()
    results.push(...data.map(({ id, title, updated_at, content }) => ({
      id, title, updated_at, excerpt: articleExcerpt(content),
    })))
    if (latest || data.length < pageSize) return results
  }
})
