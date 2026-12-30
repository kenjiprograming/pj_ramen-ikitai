import { createClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'

export function publicDatabase(event: H3Event) {
  const { supabaseUrl, supabaseKey } = useRuntimeConfig(event).public
  if (!supabaseKey) throw createError({ statusCode: 503, statusMessage: 'Missing Supabase key' })
  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}

export function databaseError() {
  return createError({ statusCode: 503, statusMessage: 'Database unavailable' })
}

export function recordId(event: H3Event) {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id < 1) throw createError({ statusCode: 404 })
  return id
}
