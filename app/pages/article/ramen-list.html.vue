<script setup lang="ts">
const breadcrumbs = [
  { label: 'トップ', to: '/ramen' },
  { label: 'ラーメンコラム' },
] as const

usePageSeo({
  title: 'ラーメンコラム | ラーメンイキタイ',
  description: '浜松市のラーメン店やおすすめ情報、ラーメンの楽しみ方などを紹介する「ラーメンイキタイ」のコラム一覧です。',
  path: '/article/ramen-list.html',
  type: 'website',
})

const { data, error } = await useFetch('/api/articles')
if (error.value) throw createError({ ...error.value, fatal: true })
</script>

<template>
  <div>
    <SiteBreadcrumbs :items="breadcrumbs" />

    <header class="mb-7 space-y-2 border-b border-ramen-border pb-5">
      <p class="text-xs font-semibold tracking-wider text-orange-800 uppercase">Column</p>
      <h1 class="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
        ラーメンコラム
      </h1>
      <p class="text-sm leading-relaxed text-stone-600 sm:text-base">
        浜松市のラーメン店やおすすめ情報、ラーメンの楽しみ方を紹介しています。
      </p>
    </header>

    <ArticleList v-if="data?.length" :articles="data" heading-level="h2" />
    <div v-else class="surface-card p-8 text-center text-stone-600">
      <p class="font-medium">公開中の記事はありません。</p>
    </div>
  </div>
</template>
