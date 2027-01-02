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
  <form class="mb-6 flex gap-2" @submit.prevent="submitKeyword">
    <input
      v-model="general"
      class="min-w-0 flex-1"
      placeholder="店名・住所・味など"
      aria-label="ラーメンを探す"
      :required="!hasActiveFilters"
    >
    <button class="action">検索</button>
  </form>
  <details :open="props.expanded" class="mb-4">
    <summary class="cursor-pointer border-b border-orange-300 py-3 text-lg font-bold">区から探す</summary>
    <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
      <NuxtLink
        v-for="area in areas"
        :key="area"
        :to="toggleAreaLocation(area)"
        :aria-current="hasSearchKeywordToken(currentQuery.all, area) ? 'true' : undefined"
        :class="[
          'rounded border py-4 text-center font-semibold transition-colors',
          hasSearchKeywordToken(currentQuery.all, area)
            ? 'border-orange-600 bg-orange-600 text-white hover:bg-orange-700'
            : 'border-orange-300 bg-white hover:bg-orange-200',
        ]"
      >
        {{ area }}
      </NuxtLink>
    </div>
  </details>
  <details v-for="filter in filterGroups" :key="filter.key" :open="props.expanded" class="mb-4">
    <summary class="cursor-pointer border-b border-orange-300 py-3 text-lg font-bold">{{ filter.title }}</summary>
    <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
      <NuxtLink
        v-for="value in filter.values"
        :key="value"
        :to="toggleFilterLocation(filter.key, value)"
        :aria-current="currentQuery[filter.key] === value ? 'true' : undefined"
        :class="[
          'rounded border py-4 text-center font-semibold transition-colors',
          currentQuery[filter.key] === value
            ? 'border-orange-600 bg-orange-600 text-white hover:bg-orange-700'
            : 'border-orange-300 bg-white hover:bg-orange-200',
        ]"
      >
        {{ value }}
      </NuxtLink>
    </div>
  </details>
  <details :open="props.expanded" class="mb-8">
    <summary class="cursor-pointer border-b border-orange-300 py-3 text-lg font-bold">営業時間から探す</summary>
    <form class="my-3 flex gap-2" @submit.prevent="submitTime">
      <select v-model="time" class="flex-1" aria-label="営業時間" required>
        <option value="" disabled>時刻を選択</option>
        <option v-for="value in timeOptions" :key="value" :value="value">{{ value }}</option>
      </select>
      <button class="action">検索</button>
    </form>
    <button
      type="button"
      :aria-pressed="isOpenNowActive"
      :class="[
        'w-full rounded px-4 py-2 font-semibold transition-colors',
        isOpenNowActive
          ? 'border-2 border-orange-800 bg-orange-700 text-white hover:bg-orange-800'
          : 'action',
      ]"
      @click="search(toggleOpenNow(currentQuery))"
    >
      {{ isOpenNowActive ? '現在営業中で絞り込み中（クリックで解除）' : '現在営業中のお店一覧 →' }}
    </button>
  </details>
</template>
