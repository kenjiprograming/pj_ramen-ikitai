<script setup lang="ts">
import {
  buildSearchConditions,
  removeSearchCondition,
  type SearchQueryKey,
} from '~~/shared/utils/searchQuery'
import { buildSearchSeo } from '~~/shared/utils/seo'

const route = useRoute()
const activeConditions = computed(() => buildSearchConditions(route.query))

const breadcrumbs = [
  { label: 'トップ', to: '/ramen' },
  { label: '店舗検索' },
] as const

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
    <SiteBreadcrumbs :items="breadcrumbs" />

    <header class="mb-6 flex flex-wrap items-baseline justify-between gap-2">
      <h1 class="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
        {{ activeConditions.length ? '検索結果' : '浜松市のラーメン店検索' }}
      </h1>
      <p
        v-if="status !== 'pending' && !error && ramens"
        class="text-sm font-medium text-stone-600 tabular-nums"
      >
        該当件数：<strong class="text-lg font-bold text-orange-800">{{ ramens.length }}</strong> 件
      </p>
    </header>

    <RamenSearch />

    <section
      v-if="activeConditions.length"
      aria-label="選択中の検索条件"
      class="surface-card mb-6 p-4 sm:p-5"
    >
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p class="text-sm font-bold text-stone-800">選択中の条件</p>
        <NuxtLink
          to="/ramen/search"
          class="rounded-sm text-sm font-semibold text-orange-800 underline underline-offset-4 transition-colors hover:text-orange-950"
        >
          条件をすべてクリア
        </NuxtLink>
      </div>
      <ul class="flex flex-wrap gap-2">
        <li
          v-for="condition in activeConditions"
          :key="condition.key"
          class="inline-flex items-center gap-1.5 rounded-full border border-orange-300 bg-orange-50 py-1 pr-1.5 pl-3 text-sm font-medium text-orange-950"
        >
          <span>{{ condition.label }}</span>
          <NuxtLink
            :to="removeConditionLocation(condition.key)"
            :aria-label="`${condition.label}を解除`"
            class="inline-flex h-6 w-6 items-center justify-center rounded-full text-orange-800 transition-colors hover:bg-orange-200 hover:text-orange-950"
          >
            ×
          </NuxtLink>
        </li>
      </ul>
    </section>

    <div
      v-if="error"
      role="alert"
      class="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800"
    >
      <p class="font-bold">検索に失敗しました。時間をおいて再読み込みしてください。</p>
    </div>

    <div
      v-else-if="status === 'pending'"
      role="status"
      aria-live="polite"
      class="grid gap-5 sm:grid-cols-2 sm:gap-6"
    >
      <p class="sr-only">検索中…</p>
      <div
        v-for="index in 4"
        :key="index"
        aria-hidden="true"
        class="surface-card overflow-hidden"
      >
        <div class="aspect-[4/3] w-full animate-pulse bg-orange-100/70" />
        <div class="space-y-3 p-5">
          <div class="flex gap-2">
            <div class="h-5 w-20 animate-pulse rounded-full bg-orange-100" />
            <div class="h-5 w-14 animate-pulse rounded-full bg-amber-100" />
          </div>
          <div class="h-6 w-2/3 animate-pulse rounded bg-stone-200" />
          <div class="h-4 w-full animate-pulse rounded bg-stone-100" />
          <div class="h-4 w-4/5 animate-pulse rounded bg-stone-100" />
        </div>
      </div>
    </div>

    <div v-else-if="ramens?.length" class="grid gap-5 sm:grid-cols-2 sm:gap-6">
      <RamenCard
        v-for="ramen in ramens"
        :key="ramen.id"
        :ramen="ramen"
        heading-level="h2"
      />
    </div>

    <div v-else class="surface-card space-y-4 p-8 text-center">
      <p class="text-lg font-bold text-stone-900">該当するお店が見つかりませんでした</p>
      <p class="text-sm leading-relaxed text-stone-600">
        検索キーワードや絞り込み条件を変更して、もう一度お試しください。
      </p>
      <div v-if="activeConditions.length" class="pt-1">
        <NuxtLink to="/ramen/search" class="action-secondary">
          条件をすべてクリアして一覧を見る
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
