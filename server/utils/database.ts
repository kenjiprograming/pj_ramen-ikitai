import { parseRecordId } from '~~/shared/utils/id'
import { isPreviewMode } from '~~/shared/utils/preview'
import { createClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'

export function isPreviewRequest(event: H3Event) {
  return isPreviewMode(useRuntimeConfig(event).public.previewMode)
}

export function publicDatabase(event: H3Event) {
  if (isPreviewRequest(event)) {
    throw createError({ statusCode: 503, statusMessage: 'Database disabled in preview' })
  }
  const { supabaseUrl, supabaseKey } = useRuntimeConfig(event).public
  if (!supabaseUrl || !supabaseKey) throw createError({ statusCode: 503, statusMessage: 'Missing Supabase key' })
  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}

export function databaseError() {
  return createError({ statusCode: 503, statusMessage: 'Database unavailable' })
}

export function recordId(event: H3Event) {
  const id = parseRecordId(getRouterParam(event, 'id'))
  if (id === null) throw createError({ statusCode: 404 })
  return id
}
