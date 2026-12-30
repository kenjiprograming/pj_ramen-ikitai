import { isPreviewMode } from '~~/shared/utils/preview'

export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return
  const { previewMode } = useRuntimeConfig().public
  const { $supabase } = useNuxtApp()
  if (isPreviewMode(previewMode) || !$supabase) {
    return navigateTo('/login')
  }
  const { data } = await $supabase.auth.getUser()
  if (data.user?.app_metadata.ramen_admin !== true) {
    return navigateTo('/login')
  }
})
