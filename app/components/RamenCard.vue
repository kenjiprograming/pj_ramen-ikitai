<script setup lang="ts">
import type { Ramen } from '~~/shared/types/records'

withDefaults(defineProps<{
  ramen: Ramen
  headingLevel?: 'h2' | 'h3'
}>(), {
  headingLevel: 'h2',
})
</script>

<template>
  <article class="surface-card group flex flex-col overflow-hidden transition-colors duration-200 hover:border-editorial-border-strong">
    <NuxtLink
      :to="`/detail/ramen-${ramen.id}.html`"
      tabindex="-1"
      aria-hidden="true"
      class="block aspect-[4/3] w-full overflow-hidden border-b border-editorial-border bg-editorial-cream"
    >
      <img
        :src="ramen.image ? imageUrl(ramen.image) : '/image/noimg.png'"
        :alt="ramen.image ? ramen.name : '画像なし'"
        class="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        loading="lazy"
        decoding="async"
      >
    </NuxtLink>

    <div class="flex flex-1 flex-col p-5 sm:p-6">
      <div class="mb-3 flex flex-wrap gap-1.5">
        <span class="badge-type">{{ ramen.type }}</span>
        <span class="badge-taste">{{ ramen.taste }}</span>
      </div>

      <component :is="headingLevel" class="font-serif text-lg font-medium leading-snug tracking-[0.05em] text-editorial-ink sm:text-[19px]">
        <NuxtLink
          :to="`/detail/ramen-${ramen.id}.html`"
          class="transition-colors hover:text-editorial-brown hover:underline hover:underline-offset-4"
        >
          {{ ramen.name }}
        </NuxtLink>
      </component>

      <dl class="mt-4 space-y-2 text-sm text-editorial-body">
        <div class="flex items-start gap-2.5">
          <dt class="sr-only">住所</dt>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            class="mt-0.5 h-4 w-4 shrink-0 text-editorial-brown-light"
          >
            <path
              fill-rule="evenodd"
              d="m9.69 18.933.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 0 0 .281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 1 0 3 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 0 0 2.273 1.765 11.842 11.842 0 0 0 .976.544l.062.029.018.008.006.003ZM10 11.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z"
              clip-rule="evenodd"
            />
          </svg>
          <dd class="min-w-0 break-words leading-relaxed">{{ ramen.address }}</dd>
        </div>

        <div class="flex items-start gap-2.5">
          <dt class="sr-only">営業時間</dt>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            class="mt-0.5 h-4 w-4 shrink-0 text-editorial-brown-light"
          >
            <path
              fill-rule="evenodd"
              d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-13a.75.75 0 0 0-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 0 0 0-1.5h-3.25V5Z"
              clip-rule="evenodd"
            />
          </svg>
          <dd class="tabular-nums leading-relaxed">
            <span>{{ displayTime(ramen.time_open) }} ～ {{ displayTime(ramen.time_close) }}</span>
            <span v-if="ramen.time_open_2 && ramen.time_close_2" class="block sm:inline">
              <span class="hidden sm:inline"> / </span>{{ displayTime(ramen.time_open_2) }} ～ {{ displayTime(ramen.time_close_2) }}
            </span>
          </dd>
        </div>

        <div class="flex items-start gap-2.5">
          <dt class="sr-only">休業日</dt>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            class="mt-0.5 h-4 w-4 shrink-0 text-editorial-brown-light"
          >
            <path
              fill-rule="evenodd"
              d="M5.75 2a.75.75 0 0 1 .75.75V4h7V2.75a.75.75 0 0 1 1.5 0V4h.25A2.75 2.75 0 0 1 18 6.75v8.5A2.75 2.75 0 0 1 15.25 18H4.75A2.75 2.75 0 0 1 2 15.25v-8.5A2.75 2.75 0 0 1 4.75 4H5V2.75A.75.75 0 0 1 5.75 2Zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75Z"
              clip-rule="evenodd"
            />
          </svg>
          <dd class="leading-relaxed">
            <span class="text-editorial-muted">休業日：</span>{{ ramen.day_close.join('・') || 'なし' }}
          </dd>
        </div>
      </dl>

      <div class="mt-auto pt-6">
        <NuxtLink
          class="action-secondary w-full hover:bg-editorial-charcoal hover:text-white"
          :to="`/detail/ramen-${ramen.id}.html`"
          :aria-label="`${ramen.name}の詳細を見る`"
        >
          <span>店舗詳細を見る</span>
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" class="h-4 w-4">
            <path
              fill-rule="evenodd"
              d="M7.21 14.77a.75.75 0 0 1 .02-1.06L11.168 10 7.23 6.29a.75.75 0 1 1 1.04-1.08l4.5 4.25a.75.75 0 0 1 0 1.08l-4.5 4.25a.75.75 0 0 1-1.06-.02Z"
              clip-rule="evenodd"
            />
          </svg>
        </NuxtLink>
      </div>
    </div>
  </article>
</template>
