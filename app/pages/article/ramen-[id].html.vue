<script setup lang="ts">
import { japanDate } from '~~/shared/utils/japanTime'
import { buildArticleDescription, buildArticleJsonLd } from '~~/shared/utils/seo'

const id = requireRecordId(useRoute().params.id)
const { data: article, error } = await useFetch(`/api/articles/${id}`)
if (error.value) throw createError({ statusCode: error.value.statusCode, fatal: true })

const breadcrumbs = computed(() => [
  { label: 'トップ', to: '/ramen' },
  { label: 'ラーメンコラム', to: '/article/ramen-list.html' },
  { label: article.value?.title ?? 'コラム記事' },
])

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
  <div v-if="article" class="mx-auto max-w-3xl">
    <SiteBreadcrumbs :items="breadcrumbs" />

    <article class="surface-card p-6 sm:p-12">
      <header class="mb-9 space-y-3 border-b border-editorial-border pb-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <p class="section-eyebrow">Column</p>
          <p class="text-xs text-editorial-muted tabular-nums sm:text-sm">
            更新日：<time :datetime="article.updated_at">{{ japanDate(new Date(article.updated_at)) }}</time>
          </p>
        </div>
        <h1 class="font-serif text-2xl font-medium leading-snug tracking-[0.06em] text-editorial-ink sm:text-3xl">
          {{ article.title }}
        </h1>
      </header>

      <!-- article.content is sanitized on the server via cleanArticle() -->
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div class="article-body" v-html="article.content" />

      <footer class="mt-12 flex flex-wrap gap-3 border-t border-editorial-border pt-6">
        <NuxtLink class="action-secondary" to="/article/ramen-list.html">
          ← コラム一覧へ戻る
        </NuxtLink>
        <NuxtLink class="action-pill" to="/ramen/search">
          ラーメン店を探す
        </NuxtLink>
      </footer>
    </article>
  </div>
</template>
