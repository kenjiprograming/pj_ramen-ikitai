import { isPreviewMode } from './preview.ts'

export const PRODUCTION_ANALYTICS_HOST = 'www.ramen-ikitai.com'
const MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/
const EXCLUDED_PATH_PREFIXES = ['/admin', '/login']

export interface AnalyticsHostInput {
  measurementId: unknown
  previewMode: unknown
  host: string | undefined
  allowedHost?: string
}

export interface AnalyticsLoadInput extends AnalyticsHostInput {
  path: string
}

export function normalizeMeasurementId(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return MEASUREMENT_ID_PATTERN.test(trimmed) ? trimmed : null
}

export function isTrackablePath(path: string): boolean {
  const pathname = (path.split(/[?#]/, 1)[0] || '/').toLowerCase()
  return !EXCLUDED_PATH_PREFIXES.some(
    prefix => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

export function isAnalyticsHost(
  host: string | undefined,
  allowedHost = PRODUCTION_ANALYTICS_HOST,
): boolean {
  if (!host) return false
  const normalizedHost = host.trim().toLowerCase().replace(/:\d+$/, '')
  return normalizedHost === allowedHost.trim().toLowerCase()
}

export function shouldEnableAnalyticsForHost(input: AnalyticsHostInput): string | null {
  if (isPreviewMode(input.previewMode)) return null
  const measurementId = normalizeMeasurementId(input.measurementId)
  if (!measurementId) return null
  if (!isAnalyticsHost(input.host, input.allowedHost)) return null
  return measurementId
}

export function shouldLoadAnalytics(input: AnalyticsLoadInput): string | null {
  const measurementId = shouldEnableAnalyticsForHost(input)
  if (!measurementId) return null
  return isTrackablePath(input.path) ? measurementId : null
}

export function gaDisableKey(measurementId: string): string {
  return `ga-disable-${measurementId}`
}

export function buildGtagBootstrapScript(
  measurementId: string,
  allowedHost = PRODUCTION_ANALYTICS_HOST,
): string {
  const id = normalizeMeasurementId(measurementId)
  if (!id) throw new Error('Invalid GA4 measurement ID')
  const normalizedHost = allowedHost.trim().toLowerCase()
  if (!/^[a-z0-9.-]+$/.test(normalizedHost)) throw new Error('Invalid analytics host')
  return [
    `if (window.location.hostname.toLowerCase() === '${normalizedHost}') {`,
    '  window.dataLayer = window.dataLayer || [];',
    '  function gtag(){dataLayer.push(arguments);}',
    '  window.gtag = gtag;',
    `  if (window.__ramenGaInitialized !== '${id}') {`,
    `    window.__ramenGaInitialized = '${id}';`,
    `    gtag('js', new Date());`,
    `    gtag('config', '${id}');`,
    '  }',
    '} else {',
    `  window['${gaDisableKey(id)}'] = true;`,
    '}',
  ].join('\n')
}
