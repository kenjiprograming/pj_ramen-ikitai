import { shouldEnableAnalyticsForHost } from './analytics.ts'
import { isPreviewMode } from './preview.ts'

export interface SecurityHeadersInput {
  supabaseUrl?: unknown
  previewMode?: unknown
  gaMeasurementId?: unknown
  host?: string
  isDev?: boolean
}

export type SecurityHeaders = Record<
  | 'X-Content-Type-Options'
  | 'Referrer-Policy'
  | 'X-Frame-Options'
  | 'Permissions-Policy'
  | 'Content-Security-Policy',
  string
>

const GA_SCRIPT_ORIGINS = ['https://www.googletagmanager.com'] as const
const GA_DATA_ORIGINS = [
  'https://*.google-analytics.com',
  'https://analytics.google.com',
  'https://*.analytics.google.com',
  'https://www.googletagmanager.com',
] as const

const DEV_CONNECT_ORIGINS = [
  'http://localhost:*',
  'http://127.0.0.1:*',
  'ws://localhost:*',
  'ws://127.0.0.1:*',
] as const

function unique(values: readonly string[]): string[] {
  return [...new Set(values)]
}

export function normalizeOrigin(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    if (!parsed.origin || parsed.origin === 'null') return null
    return parsed.origin
  } catch {
    return null
  }
}

export function buildContentSecurityPolicy(input: SecurityHeadersInput = {}): string {
  const preview = isPreviewMode(input.previewMode)
  const supabaseOrigin = preview ? null : normalizeOrigin(input.supabaseUrl)
  const analyticsEnabled = Boolean(
    shouldEnableAnalyticsForHost({
      measurementId: input.gaMeasurementId,
      previewMode: input.previewMode,
      host: input.host,
    }),
  )

  const scriptSrc = ["'self'", "'unsafe-inline'"]
  const styleSrc = ["'self'", "'unsafe-inline'"]
  const imgSrc = ["'self'", 'data:']
  const fontSrc = ["'self'"]
  const connectSrc = ["'self'"]

  if (supabaseOrigin) {
    imgSrc.push(supabaseOrigin)
    connectSrc.push(supabaseOrigin)
  }

  if (analyticsEnabled) {
    scriptSrc.push(...GA_SCRIPT_ORIGINS)
    imgSrc.push(...GA_DATA_ORIGINS)
    connectSrc.push(...GA_DATA_ORIGINS)
  }

  if (input.isDev) {
    connectSrc.push(...DEV_CONNECT_ORIGINS)
  }

  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
    "object-src 'none'",
    `script-src ${unique(scriptSrc).join(' ')}`,
    `style-src ${unique(styleSrc).join(' ')}`,
    `img-src ${unique(imgSrc).join(' ')}`,
    `font-src ${unique(fontSrc).join(' ')}`,
    `connect-src ${unique(connectSrc).join(' ')}`,
  ]

  return directives.join('; ')
}

export function buildSecurityHeaders(input: SecurityHeadersInput = {}): SecurityHeaders {
  return {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': buildContentSecurityPolicy(input),
  }
}
