<script setup lang="ts">
import { japanDate } from '~~/shared/utils/search'

const id = useRoute().params.id
const { data: article, error } = await useFetch(`/api/articles/${id}`)
if (error.value) throw createError({ statusCode: error.value.statusCode, fatal: true })
useHead({ title: `${article.value?.title} | ラーメンコラム` })
</script>

<template>
  <article v-if="article" class="rounded bg-white p-6">
    <h1 class="text-2xl font-bold">{{ article.title }}</h1>
    <p class="my-6 text-gray-600">更新日 {{ japanDate(new Date(article.updated_at)).slice(0, 10) }}</p>
    <div class="article-body" v-html="article.content" />
    <NuxtLink class="action mt-8" to="/article/ramen-list.html">一覧へ戻る</NuxtLink>
  </article>
</template>
