<script setup lang="ts">
import type { ArticleSummary } from '~~/shared/types/records'
import { japanDate } from '~~/shared/utils/japanTime'

withDefaults(defineProps<{
  articles: ArticleSummary[]
  headingLevel?: 'h2' | 'h3'
}>(), {
  headingLevel: 'h2',
})
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    <NuxtLink
      v-for="article in articles"
      :key="article.id"
      :to="`/article/ramen-${article.id}.html`"
      class="surface-card group flex flex-col p-5 transition duration-200 ease-out hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-[0_10px_24px_rgba(44,26,18,0.09)] motion-reduce:hover:translate-y-0"
    >
      <div class="mb-3 flex items-center justify-between gap-2 text-xs">
        <span class="badge-taste">コラム</span>
        <time :datetime="article.updated_at" class="tabular-nums text-stone-500">
          {{ japanDate(new Date(article.updated_at)) }}
        </time>
      </div>

      <component
        :is="headingLevel"
        class="text-lg font-bold leading-snug tracking-tight text-stone-900 transition-colors group-hover:text-orange-800"
      >
        {{ article.title }}
      </component>

      <p class="mt-3 flex-1 break-words text-sm leading-relaxed text-stone-600">
        {{ article.excerpt }}
      </p>

      <span class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-orange-800">
        <span>記事を読む</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          class="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
        >
          <path
            fill-rule="evenodd"
            d="M7.21 14.77a.75.75 0 0 1 .02-1.06L11.168 10 7.23 6.29a.75.75 0 1 1 1.04-1.08l4.5 4.25a.75.75 0 0 1 0 1.08l-4.5 4.25a.75.75 0 0 1-1.06-.02Z"
            clip-rule="evenodd"
          />
        </svg>
      </span>
    </NuxtLink>
  </div>
</template>
