<script setup lang="ts">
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
    <h1 class="mb-6 text-2xl font-bold">ラーメンコラム</h1>
    <ArticleList v-if="data?.length" :articles="data" />
    <p v-else>公開中の記事はありません。</p>
  </div>
</template>
