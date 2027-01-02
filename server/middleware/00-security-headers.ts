import { buildSecurityHeaders } from '~~/shared/utils/securityHeaders'

export default defineEventHandler((event) => {
  const { supabaseUrl, previewMode, gaMeasurementId } = useRuntimeConfig(event).public
  const host = getRequestHeader(event, 'host') || getRequestURL(event).host
  const headers = buildSecurityHeaders({
    supabaseUrl,
    previewMode,
    gaMeasurementId,
    host,
    isDev: import.meta.dev,
  })
  setResponseHeaders(event, headers)
})
