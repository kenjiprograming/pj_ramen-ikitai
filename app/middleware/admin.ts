import { isPreviewMode } from '~~/shared/utils/preview'

export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const { previewMode } = useRuntimeConfig().public
  if (isPreviewMode(previewMode)) {
    return navigateTo('/login')
  }
  const supabase = await getSupabaseClient(to.path)
  if (!supabase) {
    return navigateTo('/login')
  }
  const { data } = await supabase.auth.getUser()
  if (data.user?.app_metadata.ramen_admin !== true) {
    return navigateTo('/login')
  }
})
