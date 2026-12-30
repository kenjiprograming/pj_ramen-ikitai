import { canonicalRedirectUrl } from '~~/shared/utils/canonicalHost'

export default defineEventHandler((event) => {
  const target = canonicalRedirectUrl(getRequestHeader(event, 'host'), event.path || '/')
  if (target) {
    return sendRedirect(event, target, 301)
  }
})
