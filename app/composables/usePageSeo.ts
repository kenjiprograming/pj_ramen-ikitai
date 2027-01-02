import { toValue, type MaybeRefOrGetter } from 'vue'
import { buildNoIndexHead, buildPageHead, type PageSeoInput } from '~~/shared/utils/seo'

export function usePageSeo(input: MaybeRefOrGetter<PageSeoInput | null | undefined>) {
  useHead(() => {
    const value = toValue(input)
    return value ? buildPageHead(value) : {}
  })
}

export function useNoIndexSeo(title?: MaybeRefOrGetter<string | undefined>) {
  useHead(() => buildNoIndexHead(toValue(title)))
}
