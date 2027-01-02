<script setup lang="ts">
import { buildGoogleMapsUrl } from '~~/shared/utils/maps'
import {
  formatVerifiedAt,
  normalizeHoursNote,
  normalizeVerifiedAt,
} from '~~/shared/utils/ramenInfo'
import {
  buildRamenDescription,
  buildRestaurantJsonLd,
  RAMEN_FALLBACK_IMAGE_PATH,
} from '~~/shared/utils/seo'

const { supabaseUrl } = useRuntimeConfig().public
const id = requireRecordId(useRoute().params.id)
const { data: ramen, error } = await useFetch(`/api/ramens/${id}`)
if (error.value) throw createError({ statusCode: error.value.statusCode, fatal: true })

const googleMapsUrl = computed(() => (ramen.value ? buildGoogleMapsUrl(ramen.value) : null))
const hoursNote = computed(() => normalizeHoursNote(ramen.value?.hours_note))
const verifiedAt = computed(() => normalizeVerifiedAt(ramen.value?.verified_at))
const formattedVerifiedAt = computed(() => formatVerifiedAt(ramen.value?.verified_at))
const breadcrumbs = computed(() => [
  { label: 'トップ', to: '/ramen' },
  { label: '店舗検索', to: '/ramen/search' },
  { label: ramen.value?.name ?? '店舗詳細' },
])

usePageSeo(() => {
  const current = ramen.value
  if (!current) return null
  const resolvedImage = current.image ? imageUrl(current.image, supabaseUrl) : null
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
  <div v-if="ramen" class="mx-auto max-w-3xl">
    <SiteBreadcrumbs :items="breadcrumbs" />

    <article class="surface-card overflow-hidden">
      <div class="aspect-[4/3] w-full overflow-hidden border-b border-editorial-border bg-editorial-cream">
        <img
          :src="ramen.image ? imageUrl(ramen.image, supabaseUrl) : '/image/noimg.png'"
          :alt="ramen.image ? ramen.name : '画像なし'"
          class="h-full w-full object-cover"
          fetchpriority="high"
          decoding="async"
        >
      </div>

      <div class="p-6 sm:p-10">
        <header class="space-y-3 border-b border-editorial-border pb-6">
          <p class="section-eyebrow">Shop Detail</p>
          <div class="flex flex-wrap gap-2">
            <span class="badge-type">{{ ramen.type }}</span>
            <span class="badge-taste">{{ ramen.taste }}</span>
          </div>
          <h1 class="font-serif text-2xl font-medium leading-snug tracking-[0.06em] text-editorial-ink sm:text-3xl">
            {{ ramen.name }}
          </h1>
        </header>

        <section aria-label="店舗の基本情報" class="mt-6">
          <dl class="divide-y divide-editorial-border text-sm sm:text-base">
            <div class="grid gap-2 py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
              <dt class="flex items-center gap-2 font-medium text-editorial-muted">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  class="h-4 w-4 shrink-0 text-editorial-brown-light"
                >
                  <path
                    fill-rule="evenodd"
                    d="m9.69 18.933.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 0 0 .281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 1 0 3 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 0 0 2.273 1.765 11.842 11.842 0 0 0 .976.544l.062.029.018.008.006.003ZM10 11.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z"
                    clip-rule="evenodd"
                  />
                </svg>
                <span>住所</span>
              </dt>
              <dd class="space-y-3 text-editorial-ink">
                <p v-if="ramen.address" class="break-words leading-relaxed">{{ ramen.address }}</p>
                <a
                  v-if="googleMapsUrl"
                  :href="googleMapsUrl"
                  class="action-secondary py-2 text-xs sm:text-sm"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Google マップで開く</span>
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" class="h-4 w-4">
                    <path
                      fill-rule="evenodd"
                      d="M4.25 5.5a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75v-4a.75.75 0 0 1 1.5 0v4A2.25 2.25 0 0 1 12.75 17h-8.5A2.25 2.25 0 0 1 2 14.75v-8.5A2.25 2.25 0 0 1 4.25 4h5a.75.75 0 0 1 0 1.5h-5Z"
                      clip-rule="evenodd"
                    />
                    <path
                      fill-rule="evenodd"
                      d="M6.194 12.753a.75.75 0 0 0 1.06.053L16.5 4.44v2.81a.75.75 0 0 0 1.5 0v-4.5a.75.75 0 0 0-.75-.75h-4.5a.75.75 0 0 0 0 1.5h2.553l-9.056 8.194a.75.75 0 0 0-.053 1.06Z"
                      clip-rule="evenodd"
                    />
                  </svg>
                </a>
              </dd>
            </div>

            <div class="grid gap-2 py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
              <dt class="flex items-center gap-2 font-medium text-editorial-muted">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  class="h-4 w-4 shrink-0 text-editorial-brown-light"
                >
                  <path
                    fill-rule="evenodd"
                    d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-13a.75.75 0 0 0-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 0 0 0-1.5h-3.25V5Z"
                    clip-rule="evenodd"
                  />
                </svg>
                <span>営業時間</span>
              </dt>
              <dd class="space-y-1 tabular-nums text-editorial-ink">
                <p>{{ displayTime(ramen.time_open) }} ～ {{ displayTime(ramen.time_close) }}</p>
                <p v-if="ramen.time_open_2 && ramen.time_close_2">
                  {{ displayTime(ramen.time_open_2) }} ～ {{ displayTime(ramen.time_close_2) }}
                </p>
              </dd>
            </div>

            <div class="grid gap-2 py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
              <dt class="flex items-center gap-2 font-medium text-editorial-muted">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  class="h-4 w-4 shrink-0 text-editorial-brown-light"
                >
                  <path
                    fill-rule="evenodd"
                    d="M5.75 2a.75.75 0 0 1 .75.75V4h7V2.75a.75.75 0 0 1 1.5 0V4h.25A2.75 2.75 0 0 1 18 6.75v8.5A2.75 2.75 0 0 1 15.25 18H4.75A2.75 2.75 0 0 1 2 15.25v-8.5A2.75 2.75 0 0 1 4.75 4H5V2.75A.75.75 0 0 1 5.75 2Zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75Z"
                    clip-rule="evenodd"
                  />
                </svg>
                <span>休業日</span>
              </dt>
              <dd class="text-editorial-ink">
                <span v-if="ramen.day_close.length" class="flex flex-wrap gap-1.5">
                  <span
                    v-for="day in ramen.day_close"
                    :key="day"
                    class="inline-flex border border-editorial-border bg-editorial-cream px-2.5 py-0.5 text-sm font-medium text-editorial-ink"
                  >
                    {{ day }}
                  </span>
                </span>
                <span v-else>なし</span>
              </dd>
            </div>

            <div v-if="hoursNote" class="grid gap-2 py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
              <dt class="flex items-center gap-2 font-medium text-editorial-muted">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  class="h-4 w-4 shrink-0 text-editorial-brown-light"
                >
                  <path
                    fill-rule="evenodd"
                    d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9Z"
                    clip-rule="evenodd"
                  />
                </svg>
                <span>営業補足</span>
              </dt>
              <dd class="whitespace-pre-line break-words leading-relaxed text-editorial-body">
                {{ hoursNote }}
              </dd>
            </div>

            <div v-if="ramen.url" class="grid gap-2 py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
              <dt class="flex items-center gap-2 font-medium text-editorial-muted">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  class="h-4 w-4 shrink-0 text-editorial-brown-light"
                >
                  <path d="M12.232 4.232a2.5 2.5 0 0 1 3.536 3.536l-1.225 1.224a.75.75 0 0 0 1.061 1.06l1.224-1.224a4 4 0 0 0-5.656-5.656l-3 3a4 4 0 0 0 .225 5.865.75.75 0 0 0 .977-1.138 2.5 2.5 0 0 1-.142-3.667l3-3Z" />
                  <path d="M11.603 7.963a.75.75 0 0 0-.977 1.138 2.5 2.5 0 0 1 .142 3.667l-3 3a2.5 2.5 0 0 1-3.536-3.536l1.225-1.224a.75.75 0 0 0-1.061-1.06l-1.224 1.224a4 4 0 1 0 5.656 5.656l3-3a4 4 0 0 0-.225-5.865Z" />
                </svg>
                <span>関連 URL</span>
              </dt>
              <dd class="min-w-0">
                <a
                  :href="ramen.url"
                  class="inline-flex items-center gap-1 break-all font-medium text-editorial-brown underline decoration-editorial-brown-light underline-offset-4 transition-colors hover:text-editorial-brown-hover hover:decoration-editorial-brown-hover"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{{ ramen.url }}</span>
                </a>
              </dd>
            </div>
          </dl>
        </section>

        <div class="mt-8 space-y-1.5 border-l-2 border-editorial-brown-light bg-editorial-cream px-4 py-3 text-xs leading-relaxed text-editorial-muted">
          <p v-if="verifiedAt && formattedVerifiedAt" class="font-medium tabular-nums text-editorial-body">
            最終確認日：<time :datetime="verifiedAt">{{ formattedVerifiedAt }}</time>
          </p>
          <p>
            ※営業時間・定休日は変更される場合があります。訪問前に公式情報等をご確認ください。
          </p>
        </div>

        <footer class="mt-8 flex flex-wrap gap-3 border-t border-editorial-border pt-6">
          <NuxtLink to="/ramen/search" class="action-secondary">
            ← 店舗検索に戻る
          </NuxtLink>
          <NuxtLink to="/ramen" class="action-pill">
            トップへ戻る
          </NuxtLink>
        </footer>
      </div>
    </article>
  </div>
</template>
