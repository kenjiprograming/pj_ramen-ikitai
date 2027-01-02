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
  <div>
    <h1 class="mb-5 text-2xl font-bold">ラーメンを探す</h1>
    <img src="/image/area.png" alt="浜松駅周辺" class="mb-6 max-h-52 w-full rounded object-cover">
    <RamenSearch expanded />
    <section v-if="data?.recents.length">
      <h2 class="mb-4 text-xl font-bold">最近オープンしたラーメン店</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <RamenCard v-for="ramen in data.recents" :key="ramen.id" :ramen="ramen" />
      </div>
    </section>
    <section v-if="data">
      <h2 class="mb-4 mt-10 text-xl font-bold">ラーメンコラム</h2>
      <ArticleList :articles="data.articles" />
      <NuxtLink to="/article/ramen-list.html" class="action mt-5">一覧を見る</NuxtLink>
    </section>
  </div>
</template>
