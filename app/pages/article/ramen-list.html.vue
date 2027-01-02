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

    <header class="mb-8 space-y-2 border-b border-editorial-border pb-6">
      <p class="section-eyebrow">Column</p>
      <h1 class="font-serif text-2xl font-medium leading-snug tracking-[0.06em] text-editorial-ink sm:text-3xl">
        ラーメンコラム
      </h1>
      <p class="text-sm leading-7 text-editorial-muted sm:text-[15px]">
        浜松市のラーメン店やおすすめ情報、ラーメンの楽しみ方を紹介しています。
      </p>
    </header>

    <ArticleList v-if="data?.length" :articles="data" heading-level="h2" />
    <div v-else class="surface-card p-10 text-center text-editorial-muted">
      <p class="font-medium">公開中の記事はありません。</p>
    </div>
  </div>
</template>
