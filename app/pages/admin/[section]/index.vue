<script setup lang="ts">
import type { AdminRecord } from '~/utils/admin'

definePageMeta({ layout: 'admin', middleware: 'admin', key: route => route.path })
const { $supabase } = useNuxtApp()
const { table, title } = useSection()
const path = useRoute().path.replace(/\/$/, '')
const rows = ref<AdminRecord[]>([])
const error = ref('')
const busy = ref(false)
const page = ref(0)
const pageSize = 50
const hasNext = ref(false)

async function load(index: number) {
  const offset = index * pageSize
  const { data, error: failure } = await $supabase.from(table).select('*')
    .order('id', { ascending: false }).range(offset, offset + pageSize)
  if (failure) {
    error.value = '一覧を取得できませんでした。'
    return
  }
  page.value = index
  rows.value = data.slice(0, pageSize)
  hasNext.value = data.length > pageSize
}

async function remove(record: AdminRecord) {
  const name = 'name' in record ? record.name : record.title
  if (!confirm(`「${name}」を削除しますか？`)) return
  busy.value = true
  error.value = ''
  try {
    const { data, error: failure } = await $supabase.from(table).delete()
      .eq('id', record.id).select().single()
    if (failure) {
      error.value = failure.code === '23503' ? '商品が登録されている店舗は削除できません。' : '削除できませんでした。'
      return
    }
    if (data.image) await removeImage($supabase, data.image)
    await load(rows.value.length === 1 ? Math.max(0, page.value - 1) : page.value)
  } finally {
    busy.value = false
  }
}

await load(0)
</script>

<template>
  <div class="mb-5 flex items-center justify-between">
    <h1 class="text-xl font-bold">{{ title }}一覧</h1>
    <NuxtLink class="action" :to="`${path}/create`">新規登録</NuxtLink>
  </div>
  <p v-if="error" role="alert" class="mb-4 text-red-700">{{ error }}</p>
  <p v-if="!rows.length && !error">登録データはありません。</p>
  <ul class="divide-y divide-gray-200 rounded bg-white">
    <li v-for="record in rows" :key="record.id" class="flex flex-wrap items-center gap-3 p-4">
      <img v-if="'image' in record && record.image" :src="imageUrl(record.image)" alt="" class="h-12 w-16 object-cover">
      <span class="min-w-32 flex-1 break-words">{{ 'name' in record ? record.name : record.title }}</span>
      <span v-if="'published' in record">{{ record.published ? '公開中' : '下書き' }}</span>
      <NuxtLink v-if="table !== 'shops'" :to="`${path}/${record.id}`" class="underline">詳細</NuxtLink>
      <NuxtLink :to="`${path}/${record.id}/edit`" class="underline">編集</NuxtLink>
      <button class="text-red-700" :disabled="busy" @click="remove(record)">削除</button>
    </li>
  </ul>
  <div class="mt-5 flex gap-4">
    <button v-if="page" class="underline" @click="load(page - 1)">前へ</button>
    <button v-if="hasNext" class="underline" @click="load(page + 1)">次へ</button>
  </div>
</template>
