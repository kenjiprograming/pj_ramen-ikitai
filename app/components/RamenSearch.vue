<script setup lang="ts">
import {
  areSearchQueriesEqual,
  hasSearchKeywordToken,
  normalizeSearchQuery,
  setSearchKeyword,
  setSearchTime,
  toggleOpenNow,
  toggleSearchFilter,
  toggleSearchKeywordToken,
  type NormalizedSearchQuery,
} from '~~/shared/utils/searchQuery'

const props = defineProps<{ expanded?: boolean }>()
const route = useRoute()

const areas = ['中央区', '浜名区', '天竜区'] as const
const filterGroups = [
  { title: 'ラーメンの系統から探す', key: 'type' as const, values: types.map(type => type.split('（')[0]!) },
  { title: '味から探す', key: 'taste' as const, values: tastes },
]

const currentQuery = computed<NormalizedSearchQuery>(() =>
  route.path === '/ramen/search' ? normalizeSearchQuery(route.query) : {},
)
const hasActiveFilters = computed(() => Object.keys(currentQuery.value).length > 0)
const isOpenNowActive = computed(() => currentQuery.value.open_now === 'true')
const hasAreaSelected = computed(() => areas.some(area => hasSearchKeywordToken(currentQuery.value.all, area)))
const hasBusinessHoursSelected = computed(() => Boolean(currentQuery.value.time) || isOpenNowActive.value)

const timeOptions = computed(() => {
  const currentTime = currentQuery.value.time
  if (currentTime && !times.includes(currentTime)) {
    return [currentTime, ...times]
  }
  return times
})

const general = ref(currentQuery.value.all ?? '')
const time = ref(currentQuery.value.time ?? '')

watch(currentQuery, (next) => {
  general.value = next.all ?? ''
  time.value = next.time ?? ''
})

function search(nextQuery: NormalizedSearchQuery) {
  if (route.path === '/ramen/search' && areSearchQueriesEqual(currentQuery.value, nextQuery)) {
    return refreshNuxtData()
  }
  return navigateTo({ path: '/ramen/search', query: nextQuery })
}

function submitKeyword() {
  return search(setSearchKeyword(currentQuery.value, general.value))
}

function submitTime() {
  return search(setSearchTime(currentQuery.value, time.value))
}

function toggleAreaLocation(area: string) {
  return { path: '/ramen/search', query: toggleSearchKeywordToken(currentQuery.value, area, areas) }
}

function toggleFilterLocation(key: 'type' | 'taste', value: string) {
  return { path: '/ramen/search', query: toggleSearchFilter(currentQuery.value, key, value) }
}
</script>

<template>
  <section aria-label="ラーメン店検索" class="surface-card mb-8 p-5 sm:p-8">
    <div class="mb-4 flex flex-wrap items-baseline justify-between gap-2">
      <p class="section-eyebrow">Search</p>
      <p class="text-xs text-editorial-muted">複数条件の掛け合わせに対応</p>
    </div>

    <form class="flex flex-col gap-3 sm:flex-row" @submit.prevent="submitKeyword">
      <div class="relative flex-1">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          class="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-editorial-muted"
        >
          <path
            fill-rule="evenodd"
            d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
            clip-rule="evenodd"
          />
        </svg>
        <input
          v-model="general"
          class="w-full rounded-full border-[#707070] py-2.5 pr-4 pl-10 text-sm sm:text-[15px]"
          placeholder="店名・住所・味・エリアなどで検索（例：中央区 味噌）"
          aria-label="ラーメンを探す"
          :required="!hasActiveFilters"
        >
      </div>
      <button class="action-pill shrink-0 px-7">検索する</button>
    </form>

    <div class="mt-6 divide-y divide-editorial-border border-t border-editorial-border">
      <details :open="props.expanded" class="details-accordion py-1">
        <summary class="flex items-center justify-between gap-2 py-3.5 font-serif text-base font-medium tracking-[0.05em] text-editorial-ink transition-colors hover:text-editorial-brown">
          <span class="flex items-center gap-2.5">
            <span>区から探す</span>
            <span v-if="hasAreaSelected" class="badge-type font-sans">選択中</span>
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            class="accordion-chevron h-5 w-5 shrink-0 text-editorial-muted transition-transform duration-150"
          >
            <path
              fill-rule="evenodd"
              d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
              clip-rule="evenodd"
            />
          </svg>
        </summary>
        <div class="grid grid-cols-3 gap-2.5 pt-1 pb-5">
          <NuxtLink
            v-for="area in areas"
            :key="area"
            :to="toggleAreaLocation(area)"
            :aria-current="hasSearchKeywordToken(currentQuery.all, area) ? 'true' : undefined"
            :class="[
              'inline-flex items-center justify-center rounded-none border px-3 py-3 text-center text-sm font-medium tracking-[0.04em] transition-colors duration-150',
              hasSearchKeywordToken(currentQuery.all, area)
                ? 'border-editorial-charcoal bg-editorial-charcoal text-white hover:border-editorial-footer hover:bg-editorial-footer'
                : 'border-editorial-border bg-editorial-canvas text-editorial-body hover:border-editorial-charcoal hover:bg-editorial-cream hover:text-editorial-ink',
            ]"
          >
            {{ area }}
          </NuxtLink>
        </div>
      </details>

      <details
        v-for="filter in filterGroups"
        :key="filter.key"
        :open="props.expanded"
        class="details-accordion py-1"
      >
        <summary class="flex items-center justify-between gap-2 py-3.5 font-serif text-base font-medium tracking-[0.05em] text-editorial-ink transition-colors hover:text-editorial-brown">
          <span class="flex items-center gap-2.5">
            <span>{{ filter.title }}</span>
            <span v-if="currentQuery[filter.key]" class="badge-type font-sans">{{ currentQuery[filter.key] }}</span>
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            class="accordion-chevron h-5 w-5 shrink-0 text-editorial-muted transition-transform duration-150"
          >
            <path
              fill-rule="evenodd"
              d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
              clip-rule="evenodd"
            />
          </svg>
        </summary>
        <div class="grid grid-cols-2 gap-2.5 pt-1 pb-5 sm:grid-cols-4">
          <NuxtLink
            v-for="value in filter.values"
            :key="value"
            :to="toggleFilterLocation(filter.key, value)"
            :aria-current="currentQuery[filter.key] === value ? 'true' : undefined"
            :class="[
              'inline-flex items-center justify-center rounded-none border px-3 py-3 text-center text-sm font-medium tracking-[0.04em] transition-colors duration-150',
              currentQuery[filter.key] === value
                ? 'border-editorial-charcoal bg-editorial-charcoal text-white hover:border-editorial-footer hover:bg-editorial-footer'
                : 'border-editorial-border bg-editorial-canvas text-editorial-body hover:border-editorial-charcoal hover:bg-editorial-cream hover:text-editorial-ink',
            ]"
          >
            {{ value }}
          </NuxtLink>
        </div>
      </details>

      <details :open="props.expanded" class="details-accordion pt-1">
        <summary class="flex items-center justify-between gap-2 py-3.5 font-serif text-base font-medium tracking-[0.05em] text-editorial-ink transition-colors hover:text-editorial-brown">
          <span class="flex items-center gap-2.5">
            <span>営業時間から探す</span>
            <span v-if="hasBusinessHoursSelected" class="badge-taste font-sans">
              {{ isOpenNowActive ? '現在営業中' : currentQuery.time }}
            </span>
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            class="accordion-chevron h-5 w-5 shrink-0 text-editorial-muted transition-transform duration-150"
          >
            <path
              fill-rule="evenodd"
              d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
              clip-rule="evenodd"
            />
          </svg>
        </summary>
        <div class="space-y-3.5 pt-1 pb-2">
          <form class="flex gap-2.5" @submit.prevent="submitTime">
            <select v-model="time" class="min-w-0 flex-1 tabular-nums" aria-label="営業時間" required>
              <option value="" disabled>時刻を選択</option>
              <option v-for="value in timeOptions" :key="value" :value="value">{{ value }}</option>
            </select>
            <button class="action shrink-0 px-5">時刻で検索</button>
          </form>

          <button
            type="button"
            :aria-pressed="isOpenNowActive"
            :class="[
              'inline-flex w-full items-center justify-center gap-2.5 rounded-full border px-5 py-3 text-sm font-medium tracking-[0.06em] transition-colors duration-150',
              isOpenNowActive
                ? 'border-editorial-brown bg-editorial-brown text-white hover:border-editorial-brown-hover hover:bg-editorial-brown-hover'
                : 'border-editorial-gold bg-editorial-gold text-editorial-charcoal hover:border-editorial-gold-hover hover:bg-editorial-gold-hover',
            ]"
            @click="search(toggleOpenNow(currentQuery))"
          >
            <span
              aria-hidden="true"
              :class="[
                'h-2 w-2 shrink-0 rounded-full',
                isOpenNowActive ? 'bg-editorial-gold' : 'bg-editorial-charcoal',
              ]"
            />
            <span>
              {{ isOpenNowActive ? '現在営業中で絞り込み中（クリックで解除）' : '現在営業中のお店一覧を見る →' }}
            </span>
          </button>
        </div>
      </details>
    </div>
  </section>
</template>
