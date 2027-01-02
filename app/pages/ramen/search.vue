<script setup lang="ts">
useHead({ title: '検索 | ラーメンイキタイ' })
const route = useRoute()
const { data: ramens, error, status } = await useFetch('/api/ramens', { query: computed(() => route.query) })
</script>

<template>
  <div>
    <RamenSearch :key="route.fullPath" />
    <p v-if="error" role="alert">検索に失敗しました。再読み込みしてください。</p>
    <p v-else-if="status === 'pending'">検索中…</p>
    <template v-else-if="ramens?.length">
      <h1 class="mb-4 text-xl font-bold">検索結果 {{ ramens.length }}件</h1>
      <div class="grid gap-4 sm:grid-cols-2">
        <RamenCard v-for="ramen in ramens" :key="ramen.id" :ramen="ramen" />
      </div>
    </template>
    <p v-else>該当するお店がありません。検索条件を変えてください。</p>
  </div>
</template>
