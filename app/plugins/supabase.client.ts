import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'
import { isPreviewMode } from '~~/shared/utils/preview'

export default defineNuxtPlugin(() => {
  const { supabaseUrl, supabaseKey, previewMode } = useRuntimeConfig().public
  const disabled = isPreviewMode(previewMode) || !supabaseUrl || !supabaseKey
  const supabase: SupabaseClient | null = disabled ? null : createClient(supabaseUrl, supabaseKey)
  return { provide: { supabase } }
})
