import { resolveRobotsTagHeader } from '~~/shared/utils/crawl'

export default defineEventHandler((event) => {
  const { previewMode } = useRuntimeConfig(event).public
  const host = getRequestHeader(event, 'host') || getRequestURL(event).host
  const robotsTag = resolveRobotsTagHeader({
    host,
    previewMode,
    path: event.path || '/',
  })
  if (robotsTag) {
    setResponseHeader(event, 'X-Robots-Tag', robotsTag)
  }
})
