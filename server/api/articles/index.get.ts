import type { Article } from '~~/shared/types/records'

export default defineEventHandler(async (event): Promise<Article[]> => {
  const database = publicDatabase(event)
  const latest = getQuery(event).latest === 'true'
  const results: Article[] = []
  const pageSize = latest ? 3 : 1000
  while (true) {
    const { data, error } = await database.from('articles')
      .select('id,title,content,updated_at,published').eq('published', true)
      .order('updated_at', { ascending: false }).order('id', { ascending: false })
      .range(results.length, results.length + pageSize - 1)
    if (error) throw databaseError()
    results.push(...data.map(row => ({ ...row, content: articleExcerpt(row.content) })))
    if (latest || data.length < pageSize) return results
  }
})
