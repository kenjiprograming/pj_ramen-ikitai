import { isPreviewMode } from './preview.ts'

export const SUPABASE_CLIENT_PATH_PREFIXES = ['/admin', '/login'] as const

export interface SupabaseClientConfigInput {
  supabaseUrl: unknown
  supabaseKey: unknown
  previewMode: unknown
}

export interface SupabaseClientConfig {
  url: string
  key: string
}

export interface SupabaseClientInitInput extends SupabaseClientConfigInput {
  isClient: boolean
  path?: string
}

export function isSupabaseClientPath(path: string | undefined): boolean {
  if (!path) return false
  const rawPathname = (path.split(/[?#]/, 1)[0] || '/').toLowerCase()
  const pathname = `/${rawPathname.replace(/^\/+/, '')}`
  return SUPABASE_CLIENT_PATH_PREFIXES.some(
    prefix => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

export function resolveSupabaseClientConfig(
  input: SupabaseClientConfigInput,
): SupabaseClientConfig | null {
  if (isPreviewMode(input.previewMode)) return null
  if (typeof input.supabaseUrl !== 'string' || typeof input.supabaseKey !== 'string') return null
  const url = input.supabaseUrl.trim()
  const key = input.supabaseKey.trim()
  if (!url || !key) return null
  return { url, key }
}

export function shouldInitSupabaseClient(
  input: SupabaseClientInitInput,
): SupabaseClientConfig | null {
  if (!input.isClient) return null
  if (!isSupabaseClientPath(input.path)) return null
  return resolveSupabaseClientConfig(input)
}

export function createLazySupabaseClientLoader<TClient>(
  factory: (config: SupabaseClientConfig) => Promise<TClient>,
) {
  let cachedKey: string | null = null
  let cachedPromise: Promise<TClient> | null = null

  async function get(input: SupabaseClientInitInput): Promise<TClient | null> {
    const config = shouldInitSupabaseClient(input)
    if (!config) return null
    const key = `${config.url}\0${config.key}`
    if (!cachedPromise || cachedKey !== key) {
      cachedKey = key
      cachedPromise = factory(config).catch((error) => {
        if (cachedKey === key) {
          cachedKey = null
          cachedPromise = null
        }
        throw error
      })
    }
    return cachedPromise
  }

  function reset() {
    cachedKey = null
    cachedPromise = null
  }

  return { get, reset }
}
