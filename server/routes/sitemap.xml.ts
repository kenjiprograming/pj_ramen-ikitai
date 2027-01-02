import type { SupabaseClient } from '@supabase/supabase-js'
import { buildSitemapXml, collectKeysetPages } from '~~/shared/utils/sitemap'
import type { SitemapArticleRecord, SitemapRecord } from '~~/shared/utils/sitemap'

async function fetchPublicRamens(database: SupabaseClient): Promise<SitemapRecord[]> {
  return collectKeysetPages(async (lastId, pageSize) => {
    const { data, error } = await database
      .from('ramens')
      .select('id,updated_at')
      .gt('id', lastId)
      .order('id', { ascending: true })
      .limit(pageSize)
    if (error) throw databaseError()
    return data
  })
}

async function fetchPublishedArticles(database: SupabaseClient): Promise<SitemapArticleRecord[]> {
  return collectKeysetPages(async (lastId, pageSize) => {
    const { data, error } = await database
      .from('articles')
      .select('id,updated_at,published')
      .eq('published', true)
      .gt('id', lastId)
      .order('id', { ascending: true })
      .limit(pageSize)
    if (error) throw databaseError()
    return data
  })
}

export default defineEventHandler(async (event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') {
    throw createError({ statusCode: 405, statusMessage: 'Method Not Allowed' })
  }

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300')

  if (isPreviewRequest(event)) {
    return buildSitemapXml()
  }

  const database = publicDatabase(event)
  const [ramens, articles] = await Promise.all([
    fetchPublicRamens(database),
    fetchPublishedArticles(database),
  ])

  return buildSitemapXml({ ramens, articles })
})
