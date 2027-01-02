import type { SupabaseClient } from '@supabase/supabase-js'
import { createLazySupabaseClientLoader } from '~~/shared/utils/supabaseClient'

const clientLoader = createLazySupabaseClientLoader<SupabaseClient>(async ({ url, key }) => {
  const { createClient } = await import('@supabase/supabase-js')
  return createClient(url, key)
})

export function getSupabaseClient(path?: string): Promise<SupabaseClient | null> {
  const { supabaseUrl, supabaseKey, previewMode } = useRuntimeConfig().public
  return clientLoader.get({
    supabaseUrl,
    supabaseKey,
    previewMode,
    isClient: import.meta.client,
    path: path ?? useRoute().path,
  })
}

export async function requireSupabase(path?: string): Promise<SupabaseClient> {
  const supabase = await getSupabaseClient(path)
  if (!supabase) throw createError({ statusCode: 503, fatal: true })
  return supabase
}
