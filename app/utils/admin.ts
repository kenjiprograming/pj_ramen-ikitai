import type { SupabaseClient } from '@supabase/supabase-js'
import type { Article, Ramen, Shop } from '~~/shared/types/records'

export const sections = {
  ramen: {
    table: 'ramens', title: 'ラーメン', detail: true,
    image: { prefix: 'ramens' }, duplicateMessage: '同じ店名が登録されています。',
  },
  article: {
    table: 'articles', title: '記事', detail: true,
    image: null, duplicateMessage: null,
  },
  shop: {
    table: 'shops', title: '店舗', detail: false,
    image: { prefix: 'shops', crop: { width: 465, height: 315 } }, duplicateMessage: null,
  },
} as const

export type Section = typeof sections[keyof typeof sections]
type Records = { ramens: Ramen, articles: Article, shops: Shop }
export type AdminRecord = {
  [Table in keyof Records]: { table: Table, data: Records[Table] }
}[keyof Records]

export function useSection() {
  const section = useRoute().params.section
  if (typeof section !== 'string' || !Object.hasOwn(sections, section)) {
    throw createError({ statusCode: 404, fatal: true })
  }
  return sections[section as keyof typeof sections]
}

export function requireSupabase(): SupabaseClient {
  const { $supabase } = useNuxtApp()
  if (!$supabase) throw createError({ statusCode: 503, fatal: true })
  return $supabase
}

export async function getAdminRecord(table: Section['table']): Promise<AdminRecord> {
  const id = requireRecordId(useRoute().params.id)
  const { data, error } = await requireSupabase().from(table).select('*').eq('id', id).maybeSingle()
  if (error) throw createError({ statusCode: 503, fatal: true })
  if (!data) throw createError({ statusCode: 404, fatal: true })
  return { table, data }
}
