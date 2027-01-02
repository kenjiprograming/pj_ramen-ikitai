<script setup lang="ts">
useHead({ title: 'ラーメンコラム | ラーメンイキタイ' })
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
