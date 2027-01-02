<script setup lang="ts">
import { japanDate } from '~~/shared/utils/japanTime'
import { buildArticleDescription, buildArticleJsonLd } from '~~/shared/utils/seo'

const id = requireRecordId(useRoute().params.id)
const { data: article, error } = await useFetch(`/api/articles/${id}`)
if (error.value) throw createError({ statusCode: error.value.statusCode, fatal: true })

usePageSeo(() => {
  const current = article.value
  if (!current) return null
  return {
    title: `${current.title} | ラーメンコラム`,
    description: buildArticleDescription(current.content, current.title),
    path: `/article/ramen-${current.id}.html`,
    type: 'article',
    jsonLd: buildArticleJsonLd(current),
  }
})
</script>

<template>
  <article v-if="article" class="rounded bg-white p-6">
    <h1 class="text-2xl font-bold">{{ article.title }}</h1>
    <p class="my-6 text-gray-600">更新日 {{ japanDate(new Date(article.updated_at)) }}</p>
    <!-- article.content is sanitized on the server via cleanArticle() -->
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div class="article-body" v-html="article.content" />
    <NuxtLink class="action mt-8" to="/article/ramen-list.html">一覧へ戻る</NuxtLink>
  </article>
</template>
