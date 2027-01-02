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

    <header class="mb-7 flex flex-wrap items-end justify-between gap-3 border-b border-editorial-border pb-5">
      <div>
        <p class="section-eyebrow">Search</p>
        <h1 class="mt-1 font-serif text-2xl font-medium leading-snug tracking-[0.06em] text-editorial-ink sm:text-3xl">
          {{ activeConditions.length ? '検索結果' : '浜松市のラーメン店検索' }}
        </h1>
      </div>
      <p
        v-if="status !== 'pending' && !error && ramens"
        class="text-sm text-editorial-muted tabular-nums"
      >
        該当件数：<strong class="font-serif text-xl font-medium text-editorial-brown">{{ ramens.length }}</strong> 件
      </p>
    </header>

    <RamenSearch />

    <section
      v-if="activeConditions.length"
      aria-label="選択中の検索条件"
      class="mb-7 border border-editorial-border bg-editorial-cream p-4 sm:p-5"
    >
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p class="text-xs font-medium tracking-[0.08em] text-editorial-muted">選択中の条件</p>
        <NuxtLink
          to="/ramen/search"
          class="text-sm font-medium text-editorial-brown underline underline-offset-4 transition-colors hover:text-editorial-brown-hover"
        >
          条件をすべてクリア
        </NuxtLink>
      </div>
      <ul class="flex flex-wrap gap-2">
        <li
          v-for="condition in activeConditions"
          :key="condition.key"
          class="inline-flex items-center gap-1.5 border border-editorial-border-strong bg-white py-1 pr-1.5 pl-3 text-sm text-editorial-ink"
        >
          <span>{{ condition.label }}</span>
          <NuxtLink
            :to="removeConditionLocation(condition.key)"
            :aria-label="`${condition.label}を解除`"
            class="inline-flex h-6 w-6 items-center justify-center text-editorial-muted transition-colors hover:bg-editorial-cream hover:text-editorial-ink"
          >
            ×
          </NuxtLink>
        </li>
      </ul>
    </section>

    <div
      v-if="error"
      role="alert"
      class="border border-editorial-danger/40 bg-[#FEF2F2] p-6 text-center text-editorial-danger"
    >
      <p class="font-medium">検索に失敗しました。時間をおいて再読み込みしてください。</p>
    </div>

    <div
      v-else-if="status === 'pending'"
      role="status"
      aria-live="polite"
      class="grid gap-6 sm:grid-cols-2"
    >
      <p class="sr-only">検索中…</p>
      <div
        v-for="index in 4"
        :key="index"
        aria-hidden="true"
        class="surface-card overflow-hidden"
      >
        <div class="aspect-[4/3] w-full animate-pulse bg-editorial-cream" />
        <div class="space-y-3 p-6">
          <div class="flex gap-2">
            <div class="h-5 w-20 animate-pulse bg-editorial-cream" />
            <div class="h-5 w-14 animate-pulse bg-editorial-gold-soft" />
          </div>
          <div class="h-6 w-2/3 animate-pulse bg-editorial-cream" />
          <div class="h-4 w-full animate-pulse bg-editorial-cream" />
          <div class="h-4 w-4/5 animate-pulse bg-editorial-cream" />
        </div>
      </div>
    </div>

    <div v-else-if="ramens?.length" class="grid gap-6 sm:grid-cols-2">
      <RamenCard
        v-for="ramen in ramens"
        :key="ramen.id"
        :ramen="ramen"
        heading-level="h2"
      />
    </div>

    <div v-else class="surface-card space-y-4 p-10 text-center">
      <p class="font-serif text-lg font-medium tracking-[0.06em] text-editorial-ink">
        該当するお店が見つかりませんでした
      </p>
      <p class="text-sm leading-7 text-editorial-muted">
        検索キーワードや絞り込み条件を変更して、もう一度お試しください。
      </p>
      <div v-if="activeConditions.length" class="pt-2">
        <NuxtLink to="/ramen/search" class="action-secondary">
          条件をすべてクリアして一覧を見る
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
