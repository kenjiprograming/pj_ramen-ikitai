<script setup lang="ts">
import { SITE_NAME } from '~~/shared/utils/seo'

usePageSeo({
  title: SITE_NAME,
  description: '浜松市のラーメン店をエリア・系統・味・営業時間から探せる検索サイト「ラーメンイキタイ」。最近オープンした店舗やラーメンコラムも掲載しています。',
  path: '/ramen',
  type: 'website',
})

const { data, error } = await useAsyncData('home', async () => {
  const [recents, articles] = await Promise.all([
    $fetch('/api/ramens', { query: { recent: 'true' } }),
    $fetch('/api/articles', { query: { latest: 'true' } }),
  ])
  return { recents, articles }
})
if (error.value) throw createError({ ...error.value, fatal: true })
</script>

<template>
  <div class="space-y-10 sm:space-y-12">
    <section class="relative overflow-hidden rounded-2xl border border-ramen-border bg-ramen-bark shadow-[0_6px_24px_rgba(44,26,18,0.12)]">
      <img
        src="/image/area.png"
        alt="浜松駅周辺の街並み"
        class="h-56 w-full object-cover sm:h-64"
        fetchpriority="high"
        decoding="async"
      >
      <div
        aria-hidden="true"
        class="absolute inset-0 bg-gradient-to-r from-[#2C1A12]/90 via-[#2C1A12]/70 to-[#2C1A12]/40"
      />
      <div class="absolute inset-0 flex flex-col justify-end p-6 text-white sm:justify-center sm:p-8">
        <p class="mb-2 inline-flex w-fit items-center rounded-full bg-orange-700/90 px-3 py-1 text-xs font-semibold tracking-wide text-white">
          浜松市ローカルラーメンガイド
        </p>
        <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">
          浜松のラーメン店を探す
        </h1>
        <p class="mt-2 max-w-xl text-sm leading-relaxed text-stone-100 sm:text-base">
          エリア・系統・味・営業時間から、いま行きたい浜松市のラーメン店をすぐに見つけられます。
        </p>
        <div class="mt-4 flex flex-wrap gap-2.5">
          <NuxtLink
            to="/ramen/search?open_now=true"
            class="focus-on-dark inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-800"
          >
            <span aria-hidden="true" class="h-2 w-2 rounded-full bg-emerald-300" />
            <span>現在営業中のお店を見る</span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <RamenSearch expanded />

    <section v-if="data?.recents.length" class="space-y-5">
      <div class="flex flex-wrap items-end justify-between gap-3 border-b border-ramen-border pb-3">
        <div>
          <p class="text-xs font-semibold tracking-wider text-orange-800 uppercase">New Open</p>
          <h2 class="mt-0.5 text-xl font-bold tracking-tight text-stone-900 sm:text-2xl">
            最近オープンしたラーメン店
          </h2>
        </div>
        <NuxtLink
          to="/ramen/search"
          class="inline-flex items-center gap-1 rounded-sm text-sm font-semibold text-orange-800 transition-colors hover:text-orange-950 hover:underline"
        >
          <span>すべてのお店を見る</span>
          <span aria-hidden="true">→</span>
        </NuxtLink>
      </div>
      <div class="grid gap-5 sm:grid-cols-2 sm:gap-6">
        <RamenCard
          v-for="ramen in data.recents"
          :key="ramen.id"
          :ramen="ramen"
          heading-level="h3"
        />
      </div>
    </section>

    <section v-if="data?.articles.length" class="space-y-5">
      <div class="flex flex-wrap items-end justify-between gap-3 border-b border-ramen-border pb-3">
        <div>
          <p class="text-xs font-semibold tracking-wider text-orange-800 uppercase">Column</p>
          <h2 class="mt-0.5 text-xl font-bold tracking-tight text-stone-900 sm:text-2xl">
            ラーメンコラム
          </h2>
        </div>
        <NuxtLink
          to="/article/ramen-list.html"
          class="inline-flex items-center gap-1 rounded-sm text-sm font-semibold text-orange-800 transition-colors hover:text-orange-950 hover:underline"
        >
          <span>一覧を見る</span>
          <span aria-hidden="true">→</span>
        </NuxtLink>
      </div>
      <ArticleList :articles="data.articles" heading-level="h3" />
      <div class="pt-1">
        <NuxtLink to="/article/ramen-list.html" class="action-secondary">
          コラム一覧を見る
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
