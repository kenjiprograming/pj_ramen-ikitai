import { parseRecordId } from '~~/shared/utils/id'

export function requireRecordId(raw: unknown) {
  const id = parseRecordId(raw)
  if (id === null) throw createError({ statusCode: 404, fatal: true })
  return id
}
