import { buildRobotsTxt } from '~~/shared/utils/crawl'

export default defineEventHandler((event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') {
    throw createError({ statusCode: 405, statusMessage: 'Method Not Allowed' })
  }

  const { previewMode } = useRuntimeConfig(event).public
  const host = getRequestHeader(event, 'host') || getRequestURL(event).host

  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300')
  setResponseHeader(event, 'Vary', 'Host')

  return buildRobotsTxt({ host, previewMode })
})
