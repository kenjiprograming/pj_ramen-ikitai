export interface PolicyLink {
  to: string
  label: string
}

export const POLICY_LINKS: readonly PolicyLink[] = [
  { to: '/site-policy', label: 'このサイトについて' },
  { to: '/privacy-policy', label: '個人情報保護方針' },
]

export const POLICY_LAST_UPDATED_ISO = '2027-01-01'
export const POLICY_LAST_UPDATED = '2027年1月1日'

const LEGACY_POLICY_REDIRECTS: Readonly<Record<string, string>> = {
  '/pdf/site-policy.pdf': '/site-policy',
  '/pdf/privacy-policy.pdf': '/privacy-policy',
}

export function policyRedirectPath(pathAndQuery: string | undefined): string | null {
  if (!pathAndQuery) return null
  const pathname = (pathAndQuery.split(/[?#]/, 1)[0] || '/').toLowerCase()
  return LEGACY_POLICY_REDIRECTS[pathname] ?? null
}
