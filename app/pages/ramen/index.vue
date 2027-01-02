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
  <div class="space-y-12 sm:space-y-16">
    <section class="grid overflow-hidden border border-editorial-border bg-editorial-cream md:grid-cols-12">
      <div class="order-1 aspect-[4/3] w-full overflow-hidden border-b border-editorial-border bg-editorial-surface md:order-2 md:col-span-6 md:aspect-auto md:min-h-[320px] md:border-b-0 md:border-l">
        <img
          src="/image/area.png"
          alt="浜松駅周辺の街並み"
          class="h-full w-full object-cover"
          fetchpriority="high"
          decoding="async"
        >
      </div>

      <div class="order-2 flex flex-col justify-center p-6 sm:p-10 md:order-1 md:col-span-6">
        <p class="section-eyebrow">Hamamatsu Ramen Guide</p>
        <h1 class="mt-3 font-serif text-2xl font-medium leading-snug tracking-[0.08em] text-editorial-ink sm:text-3xl">
          浜松のラーメン店を探す
        </h1>
        <p class="mt-4 max-w-lg text-sm leading-7 text-editorial-body sm:text-[15px]">
          エリア・系統・味・営業時間から、いま行きたい浜松市のラーメン店を丁寧に探せるローカルガイドです。
        </p>
        <div class="mt-6 flex flex-wrap items-center gap-3">
          <NuxtLink to="/ramen/search?open_now=true" class="action-gold">
            <span aria-hidden="true" class="h-2 w-2 rounded-full bg-editorial-charcoal" />
            <span>現在営業中のお店を見る</span>
          </NuxtLink>
          <NuxtLink
            to="/ramen/search"
            class="inline-flex items-center gap-1 py-2 text-sm font-medium tracking-[0.06em] text-editorial-brown transition-colors hover:text-editorial-brown-hover hover:underline hover:underline-offset-4"
          >
            <span>すべてのお店を見る</span>
            <span aria-hidden="true">→</span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <RamenSearch expanded />

    <section v-if="data?.recents.length" class="space-y-6">
      <div class="flex flex-wrap items-end justify-between gap-3 border-b border-editorial-border pb-4">
        <div>
          <p class="section-eyebrow">New Open</p>
          <h2 class="section-heading mt-1">
            最近オープンしたラーメン店
          </h2>
        </div>
        <NuxtLink
          to="/ramen/search"
          class="inline-flex items-center gap-1 text-sm font-medium tracking-[0.06em] text-editorial-brown transition-colors hover:text-editorial-brown-hover hover:underline hover:underline-offset-4"
        >
          <span>すべてのお店を見る</span>
          <span aria-hidden="true">→</span>
        </NuxtLink>
      </div>
      <div class="grid gap-6 sm:grid-cols-2">
        <RamenCard
          v-for="ramen in data.recents"
          :key="ramen.id"
          :ramen="ramen"
          heading-level="h3"
        />
      </div>
    </section>

    <section
      v-if="data?.articles.length"
      class="space-y-6 border border-editorial-border bg-editorial-cream p-6 sm:p-8"
    >
      <div class="flex flex-wrap items-end justify-between gap-3 border-b border-editorial-border pb-4">
        <div>
          <p class="section-eyebrow">Column</p>
          <h2 class="section-heading mt-1">
            ラーメンコラム
          </h2>
        </div>
        <NuxtLink
          to="/article/ramen-list.html"
          class="inline-flex items-center gap-1 text-sm font-medium tracking-[0.06em] text-editorial-brown transition-colors hover:text-editorial-brown-hover hover:underline hover:underline-offset-4"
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
