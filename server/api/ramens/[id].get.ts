import type { Ramen } from '~~/shared/types/records'

export default defineEventHandler(async (event): Promise<Ramen> => {
  if (isPreviewRequest(event)) throw createError({ statusCode: 404 })
  const { data, error } = await publicDatabase(event).from('ramens')
    .select('*').eq('id', recordId(event)).maybeSingle()
  if (error) throw databaseError()
  if (!data) throw createError({ statusCode: 404 })
  return data
})
