export const ERROR_PAGE_HOME_PATH = '/ramen'
export const ERROR_PAGE_ROBOTS = 'noindex, nofollow'

export type ErrorPageCategory = 'not-found' | 'service-unavailable' | 'server-error' | 'client-error'

export interface ErrorLike {
  statusCode?: unknown
  status?: unknown
  message?: unknown
  statusMessage?: unknown
  statusText?: unknown
  stack?: unknown
  data?: unknown
}

export interface ErrorPageContent {
  statusCode: number
  category: ErrorPageCategory
  title: string
  heading: string
  description: string
}

const SITE_NAME = 'ラーメンイキタイ'

function parseHttpErrorStatus(value: unknown): number | null {
  const numeric = typeof value === 'string' && /^\d{3}$/.test(value.trim())
    ? Number(value.trim())
    : value
  if (typeof numeric !== 'number' || !Number.isInteger(numeric)) return null
  if (numeric < 400 || numeric > 599) return null
  return numeric
}

export function resolveErrorStatusCode(error: ErrorLike | null | undefined): number {
  if (!error || typeof error !== 'object') return 500
  return parseHttpErrorStatus(error.statusCode)
    ?? parseHttpErrorStatus(error.status)
    ?? 500
}

export function resolveErrorPage(error: ErrorLike | null | undefined): ErrorPageContent {
  const statusCode = resolveErrorStatusCode(error)

  if (statusCode === 404) {
    return {
      statusCode,
      category: 'not-found',
      title: `ページが見つかりません | ${SITE_NAME}`,
      heading: 'ページが見つかりません',
      description: 'お探しのページは削除されたか、URLが変更された可能性があります。URLをご確認のうえ、トップページから再度お探しください。',
    }
  }

  if (statusCode === 503) {
    return {
      statusCode,
      category: 'service-unavailable',
      title: `一時的にご利用いただけません | ${SITE_NAME}`,
      heading: '一時的にご利用いただけません',
      description: 'ただいまメンテナンス中、または一時的な障害によりページを表示できません。しばらく時間をおいてから再度お試しください。',
    }
  }

  if (statusCode >= 500) {
    return {
      statusCode,
      category: 'server-error',
      title: `サーバーエラーが発生しました | ${SITE_NAME}`,
      heading: 'サーバーエラーが発生しました',
      description: '申し訳ありませんが、サーバー側でエラーが発生しページを表示できませんでした。しばらく時間をおいてから再度お試しください。',
    }
  }

  return {
    statusCode,
    category: 'client-error',
    title: `ページを表示できません | ${SITE_NAME}`,
    heading: 'ページを表示できません',
    description: 'リクエストを正しく処理できませんでした。URLをご確認のうえ、トップページから再度お試しください。',
  }
}
