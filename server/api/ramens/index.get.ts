import type { Ramen } from '~~/shared/types/records'
import { matches } from '~~/shared/utils/search'
import { recentCutoff } from '~~/shared/utils/japanTime'

export default defineEventHandler(async (event) => {
  if (isPreviewRequest(event)) return []
  const database = publicDatabase(event)
  const query = getQuery(event)
  const results: Ramen[] = []
  const pageSize = 1000
  let lastId = 0
  while (true) {
    let request = database.from('ramens').select('*').gt('id', lastId).order('id').limit(pageSize)
    if (query.recent === 'true') request = request.gt('date_open', recentCutoff())
    const { data, error } = await request
    if (error) throw databaseError()
    results.push(...data.filter(row => query.recent === 'true' || matches(row, query)))
    if (data.length < pageSize) return results
    lastId = data[data.length - 1].id
  }
})
