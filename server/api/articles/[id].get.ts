import type { Article } from '~~/shared/types/records'

export default defineEventHandler(async (event): Promise<Article> => {
  if (isPreviewRequest(event)) throw createError({ statusCode: 404 })
  const { data, error } = await publicDatabase(event).from('articles')
    .select('*').eq('id', recordId(event)).eq('published', true).maybeSingle()
  if (error) throw databaseError()
  if (!data) throw createError({ statusCode: 404 })
  return { ...data, content: cleanArticle(data.content) }
})
