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
  <section aria-label="ラーメン店検索" class="surface-card mb-8 p-5 sm:p-6">
    <form class="flex flex-col gap-2.5 sm:flex-row" @submit.prevent="submitKeyword">
      <div class="relative flex-1">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          class="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-stone-400"
        >
          <path
            fill-rule="evenodd"
            d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
            clip-rule="evenodd"
          />
        </svg>
        <input
          v-model="general"
          class="w-full pl-10"
          placeholder="店名・住所・味・エリアなどで検索（例：中央区 味噌）"
          aria-label="ラーメンを探す"
          :required="!hasActiveFilters"
        >
      </div>
      <button class="action shrink-0 px-6">検索する</button>
    </form>

    <div class="mt-5 divide-y divide-ramen-border border-t border-ramen-border">
      <details :open="props.expanded" class="details-accordion py-1">
        <summary class="flex items-center justify-between gap-2 rounded-lg py-3 text-base font-bold text-stone-900 transition-colors hover:text-orange-800">
          <span class="flex items-center gap-2">
            <span>区から探す</span>
            <span v-if="hasAreaSelected" class="badge-type">選択中</span>
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            class="accordion-chevron h-5 w-5 shrink-0 text-stone-500 transition-transform duration-150"
          >
            <path
              fill-rule="evenodd"
              d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
              clip-rule="evenodd"
            />
          </svg>
        </summary>
        <div class="grid grid-cols-3 gap-2 pt-1 pb-4">
          <NuxtLink
            v-for="area in areas"
            :key="area"
            :to="toggleAreaLocation(area)"
            :aria-current="hasSearchKeywordToken(currentQuery.all, area) ? 'true' : undefined"
            :class="[
              'inline-flex items-center justify-center rounded-xl border px-3 py-3 text-center text-sm font-semibold transition duration-150',
              hasSearchKeywordToken(currentQuery.all, area)
                ? 'border-orange-700 bg-orange-700 text-white shadow-xs hover:bg-orange-800'
                : 'border-ramen-border bg-ramen-canvas/60 text-stone-800 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-900',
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
        <summary class="flex items-center justify-between gap-2 rounded-lg py-3 text-base font-bold text-stone-900 transition-colors hover:text-orange-800">
          <span class="flex items-center gap-2">
            <span>{{ filter.title }}</span>
            <span v-if="currentQuery[filter.key]" class="badge-type">{{ currentQuery[filter.key] }}</span>
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            class="accordion-chevron h-5 w-5 shrink-0 text-stone-500 transition-transform duration-150"
          >
            <path
              fill-rule="evenodd"
              d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
              clip-rule="evenodd"
            />
          </svg>
        </summary>
        <div class="grid grid-cols-2 gap-2 pt-1 pb-4 sm:grid-cols-4">
          <NuxtLink
            v-for="value in filter.values"
            :key="value"
            :to="toggleFilterLocation(filter.key, value)"
            :aria-current="currentQuery[filter.key] === value ? 'true' : undefined"
            :class="[
              'inline-flex items-center justify-center rounded-xl border px-3 py-3 text-center text-sm font-semibold transition duration-150',
              currentQuery[filter.key] === value
                ? 'border-orange-700 bg-orange-700 text-white shadow-xs hover:bg-orange-800'
                : 'border-ramen-border bg-ramen-canvas/60 text-stone-800 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-900',
            ]"
          >
            {{ value }}
          </NuxtLink>
        </div>
      </details>

      <details :open="props.expanded" class="details-accordion pt-1">
        <summary class="flex items-center justify-between gap-2 rounded-lg py-3 text-base font-bold text-stone-900 transition-colors hover:text-orange-800">
          <span class="flex items-center gap-2">
            <span>営業時間から探す</span>
            <span v-if="hasBusinessHoursSelected" class="badge-taste">
              {{ isOpenNowActive ? '現在営業中' : currentQuery.time }}
            </span>
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            class="accordion-chevron h-5 w-5 shrink-0 text-stone-500 transition-transform duration-150"
          >
            <path
              fill-rule="evenodd"
              d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
              clip-rule="evenodd"
            />
          </svg>
        </summary>
        <div class="space-y-3 pt-1 pb-2">
          <form class="flex gap-2" @submit.prevent="submitTime">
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
              'inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition duration-150',
              isOpenNowActive
                ? 'border-2 border-teal-800 bg-teal-700 text-white shadow-xs hover:bg-teal-800'
                : 'border border-teal-700/30 bg-teal-50 text-teal-900 hover:border-teal-700 hover:bg-teal-100',
            ]"
            @click="search(toggleOpenNow(currentQuery))"
          >
            <span
              aria-hidden="true"
              :class="[
                'h-2.5 w-2.5 shrink-0 rounded-full',
                isOpenNowActive ? 'bg-emerald-300' : 'bg-teal-600',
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
