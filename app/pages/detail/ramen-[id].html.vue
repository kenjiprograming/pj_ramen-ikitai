<script setup lang="ts">
import { buildGoogleMapsUrl } from '~~/shared/utils/maps'
import {
  buildRamenDescription,
  buildRestaurantJsonLd,
  RAMEN_FALLBACK_IMAGE_PATH,
} from '~~/shared/utils/seo'

const id = requireRecordId(useRoute().params.id)
const { data: ramen, error } = await useFetch(`/api/ramens/${id}`)
if (error.value) throw createError({ statusCode: error.value.statusCode, fatal: true })

const googleMapsUrl = computed(() => (ramen.value ? buildGoogleMapsUrl(ramen.value) : null))

usePageSeo(() => {
  const current = ramen.value
  if (!current) return null
  const resolvedImage = current.image ? imageUrl(current.image) : null
  return {
    title: `${current.name} | ラーメンイキタイ`,
    description: buildRamenDescription(current),
    path: `/detail/ramen-${current.id}.html`,
    type: 'website',
    image: resolvedImage,
    fallbackImagePath: RAMEN_FALLBACK_IMAGE_PATH,
    jsonLd: buildRestaurantJsonLd(current, { imageUrl: resolvedImage }),
  }
})
</script>

<template>
  <article v-if="ramen" class="mx-auto max-w-xl rounded bg-white p-6">
    <h1 class="text-2xl font-bold">{{ ramen.name }}</h1>
    <p class="my-3 text-orange-800">{{ ramen.type }}・{{ ramen.taste }}</p>
    <img :src="ramen.image ? imageUrl(ramen.image) : '/image/noimg.png'" :alt="ramen.image ? ramen.name : '画像なし'" class="w-full rounded">
    <dl class="mt-6 grid grid-cols-[auto_1fr] gap-4">
      <dt>住所</dt>
      <dd class="flex flex-col items-start gap-1">
        <span v-if="ramen.address">{{ ramen.address }}</span>
        <a
          v-if="googleMapsUrl"
          :href="googleMapsUrl"
          class="text-sm font-medium text-orange-700 underline hover:text-orange-900"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google マップで開く
        </a>
      </dd>
      <dt>営業時間</dt>
      <dd>
        {{ displayTime(ramen.time_open) }} ～ {{ displayTime(ramen.time_close) }}
        <div v-if="ramen.time_open_2 && ramen.time_close_2">{{ displayTime(ramen.time_open_2) }} ～ {{ displayTime(ramen.time_close_2) }}</div>
      </dd>
      <dt>休業日</dt><dd>{{ ramen.day_close.join('・') || 'なし' }}</dd>
      <dt>URL</dt><dd><a :href="ramen.url" class="break-all underline" target="_blank" rel="noopener noreferrer">{{ ramen.url }}</a></dd>
    </dl>
  </article>
</template>
