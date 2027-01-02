<script setup lang="ts">
const props = defineProps<{ expanded?: boolean }>()
const route = useRoute()
const general = ref(String(route.query.all ?? ''))
const time = ref('')
const filters = [
  { title: '区から探す', key: 'all', values: ['中央区', '浜名区', '天竜区'] },
  { title: 'ラーメンの系統から探す', key: 'type', values: types.map(type => type.split('（')[0]!) },
  { title: '味から探す', key: 'taste', values: tastes },
]

function search(query: Record<string, string>) {
  if (
    route.path === '/ramen/search'
    && query.open_now === 'true'
    && route.query.open_now === 'true'
    && Object.keys(route.query).length === 1
  ) {
    return refreshNuxtData()
  }
  return navigateTo({ path: '/ramen/search', query })
}
</script>

<template>
  <form class="mb-6 flex gap-2" @submit.prevent="search({ all: general.trim() })">
    <input v-model="general" class="min-w-0 flex-1" placeholder="店名・住所・味など" aria-label="ラーメンを探す" required>
    <button class="action">検索</button>
  </form>
  <details v-for="filter in filters" :key="filter.key" :open="props.expanded" class="mb-4">
    <summary class="cursor-pointer border-b border-orange-300 py-3 text-lg font-bold">{{ filter.title }}</summary>
    <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
      <NuxtLink
        v-for="value in filter.values" :key="value"
        :to="{ path: '/ramen/search', query: { [filter.key]: value } }"
        class="rounded border border-orange-300 bg-white py-4 text-center font-semibold hover:bg-orange-200"
      >
        {{ value }}
      </NuxtLink>
    </div>
  </details>
  <details :open="props.expanded" class="mb-8">
    <summary class="cursor-pointer border-b border-orange-300 py-3 text-lg font-bold">営業時間から探す</summary>
    <form class="my-3 flex gap-2" @submit.prevent="search({ time })">
      <select v-model="time" class="flex-1" aria-label="営業時間" required>
        <option value="" disabled>時刻を選択</option>
        <option v-for="value in times" :key="value">{{ value }}</option>
      </select>
      <button class="action">検索</button>
    </form>
    <button class="action w-full" @click="search({ open_now: 'true' })">現在営業中のお店一覧 →</button>
  </details>
</template>
