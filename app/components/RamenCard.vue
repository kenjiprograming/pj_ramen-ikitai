<script setup lang="ts">
import type { Ramen } from '~~/shared/types/records'
defineProps<{ ramen: Ramen }>()
</script>

<template>
  <article class="rounded bg-white p-4">
    <img :src="ramen.image ? imageUrl(ramen.image) : '/image/noimg.png'" :alt="ramen.image ? ramen.name : '画像なし'" class="mb-3 w-full rounded object-cover" loading="lazy">
    <h2 class="text-xl font-bold">{{ ramen.name }}</h2>
    <p class="my-2 text-orange-800">{{ ramen.type }}・{{ ramen.taste }}</p>
    <p>{{ ramen.address }}</p>
    <p>{{ displayTime(ramen.time_open) }} ～ {{ displayTime(ramen.time_close) }}
      <span v-if="ramen.time_open_2 && ramen.time_close_2"> / {{ displayTime(ramen.time_open_2) }} ～ {{ displayTime(ramen.time_close_2) }}</span>
    </p>
    <p>休業日 {{ ramen.day_close.join('・') || 'なし' }}</p>
    <NuxtLink class="action mt-4" :to="`/detail/ramen-${ramen.id}.html`">詳細</NuxtLink>
  </article>
</template>
