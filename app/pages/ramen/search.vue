<script setup lang="ts">
import {
  buildSearchConditions,
  removeSearchCondition,
  type SearchQueryKey,
} from '~~/shared/utils/searchQuery'
import { buildSearchSeo } from '~~/shared/utils/seo'

const route = useRoute()
const activeConditions = computed(() => buildSearchConditions(route.query))

usePageSeo(() => {
  const seo = buildSearchSeo(route.query)
  return {
    title: seo.title,
    description: seo.description,
    path: seo.canonicalPath,
    type: 'website',
    robots: seo.robots,
  }
})
const { data: ramens, error, status } = await useFetch('/api/ramens', { query: computed(() => route.query) })

function removeConditionLocation(key: SearchQueryKey) {
  return { path: '/ramen/search', query: removeSearchCondition(route.query, key) }
}
</script>

<template>
  <div>
    <RamenSearch />
    <section
      v-if="activeConditions.length"
      aria-label="選択中の検索条件"
      class="mb-6 rounded border border-orange-300 bg-white p-4"
    >
      <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p class="text-sm font-bold text-gray-700">選択中の条件</p>
        <NuxtLink
          to="/ramen/search"
          class="text-sm font-semibold text-orange-700 underline hover:text-orange-900"
        >
          条件をすべてクリア
        </NuxtLink>
      </div>
      <ul class="flex flex-wrap gap-2">
        <li
          v-for="condition in activeConditions"
          :key="condition.key"
          class="inline-flex items-center gap-1.5 rounded-full border border-orange-300 bg-orange-50 px-3 py-1 text-sm font-medium text-orange-900"
        >
          <span>{{ condition.label }}</span>
          <NuxtLink
            :to="removeConditionLocation(condition.key)"
            :aria-label="`${condition.label}を解除`"
            class="inline-flex h-5 w-5 items-center justify-center rounded-full text-orange-700 hover:bg-orange-200 hover:text-orange-950"
          >
            ×
          </NuxtLink>
        </li>
      </ul>
    </section>
    <p v-if="error" role="alert">検索に失敗しました。再読み込みしてください。</p>
    <p v-else-if="status === 'pending'">検索中…</p>
    <template v-else-if="ramens?.length">
      <h1 class="mb-4 text-xl font-bold">検索結果 {{ ramens.length }}件</h1>
      <div class="grid gap-4 sm:grid-cols-2">
        <RamenCard v-for="ramen in ramens" :key="ramen.id" :ramen="ramen" />
      </div>
    </template>
    <p v-else>該当するお店がありません。検索条件を変えてください。</p>
  </div>
</template>
