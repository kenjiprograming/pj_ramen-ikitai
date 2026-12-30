export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return
  const { $supabase } = useNuxtApp()
  const { data } = await $supabase.auth.getUser()
  if (data.user?.app_metadata.ramen_admin !== true) {
    return navigateTo('/login')
  }
})
