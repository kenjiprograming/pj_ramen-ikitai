import type { Ramen } from '~~/shared/types/records'
import { matches } from '~~/shared/utils/search'
import { parseSearchQuery } from '~~/shared/utils/searchQuery'
import { recentCutoff } from '~~/shared/utils/japanTime'

export default defineEventHandler(async (event) => {
  if (isPreviewRequest(event)) return []
  const query = getQuery(event)
  const isRecent = query.recent === 'true'
  const searchQuery = isRecent
    ? Object.fromEntries(Object.entries(query).filter(([key]) => key !== 'recent'))
    : query
  const parsed = parseSearchQuery(searchQuery)
  if (!parsed.valid) return []

  const database = publicDatabase(event)
  const now = new Date()
  if (parsed.query.open_now === 'true') setHeader(event, 'Cache-Control', 'no-store')
  const results: Ramen[] = []
  const pageSize = 1000
  let lastId = 0
  while (true) {
    let request = database.from('ramens').select('*').gt('id', lastId).order('id').limit(pageSize)
    if (isRecent) request = request.gt('date_open', recentCutoff(now))
    const { data, error } = await request
    if (error) throw databaseError()
    results.push(...data.filter(row => matches(row, parsed.query, now)))
    if (data.length < pageSize) return results
    lastId = data[data.length - 1].id
  }
})
