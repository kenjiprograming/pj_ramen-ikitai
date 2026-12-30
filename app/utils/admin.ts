import type { Article, Ramen, Shop } from '~~/shared/types/records'

export const sections = {
  ramen: { table: 'ramens', title: 'ラーメン' },
  article: { table: 'articles', title: '記事' },
  shop: { table: 'shops', title: '店舗' },
} as const

export type Section = keyof typeof sections
export type AdminRecord = Ramen | Article | Shop

export function useSection() {
  const section = useRoute().params.section
  if (typeof section !== 'string' || !Object.hasOwn(sections, section)) {
    throw createError({ statusCode: 404 })
  }
  return sections[section as Section]
}

export async function getAdminRecord(table: string): Promise<AdminRecord> {
  const id = Number(useRoute().params.id)
  if (!Number.isSafeInteger(id) || id <= 0) throw createError({ statusCode: 404 })
  const { data, error } = await useNuxtApp().$supabase.from(table).select('*').eq('id', id).maybeSingle()
  if (error) throw createError({ statusCode: 503 })
  if (!data) throw createError({ statusCode: 404 })
  return data
}
