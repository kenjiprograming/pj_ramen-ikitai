import { policyRedirectPath } from '~~/shared/utils/policy'

export default defineEventHandler((event) => {
  const target = policyRedirectPath(event.path || '/')
  if (target) {
    return sendRedirect(event, target, 301)
  }
})
