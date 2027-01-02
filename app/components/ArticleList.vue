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
  <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    <NuxtLink
      v-for="article in articles"
      :key="article.id"
      :to="`/article/ramen-${article.id}.html`"
      class="surface-card group flex flex-col p-6 transition-colors duration-150 hover:border-editorial-border-strong"
    >
      <div class="mb-3.5 flex items-center justify-between gap-2">
        <span class="text-[11px] font-medium tracking-[0.14em] text-editorial-brown uppercase">Column</span>
        <time :datetime="article.updated_at" class="text-xs tabular-nums text-editorial-muted">
          {{ japanDate(new Date(article.updated_at)) }}
        </time>
      </div>

      <component
        :is="headingLevel"
        class="font-serif text-lg font-medium leading-snug tracking-[0.05em] text-editorial-ink transition-colors group-hover:text-editorial-brown"
      >
        {{ article.title }}
      </component>

      <p class="mt-3 flex-1 break-words text-sm leading-7 text-editorial-muted">
        {{ article.excerpt }}
      </p>

      <span class="mt-5 inline-flex items-center gap-1.5 border-t border-editorial-border pt-4 text-xs font-medium tracking-[0.08em] text-editorial-ink transition-colors group-hover:text-editorial-brown">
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
