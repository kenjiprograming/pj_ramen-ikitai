<script setup lang="ts">
import type { ArticleSummary } from '~~/shared/types/records'
import { japanDate } from '~~/shared/utils/japanTime'
defineProps<{ articles: ArticleSummary[] }>()
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-3">
    <NuxtLink
      v-for="article in articles" :key="article.id" :to="`/article/ramen-${article.id}.html`"
      class="rounded bg-white p-5 hover:bg-orange-200"
    >
      <h2 class="text-lg font-bold">{{ article.title }}</h2>
      <time class="text-sm text-gray-600">{{ japanDate(new Date(article.updated_at)) }}</time>
      <p class="mt-3 break-words">{{ article.excerpt }}</p>
    </NuxtLink>
  </div>
</template>
