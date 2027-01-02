<script setup lang="ts">
import { formatVerifiedAt, normalizeHoursNote } from '~~/shared/utils/ramenInfo'

definePageMeta({ layout: 'admin', middleware: 'admin', key: route => route.path })
const { table, detail } = useSection()
if (!detail) throw createError({ statusCode: 404, fatal: true })
const record = await getAdminRecord(table)
</script>

<template>
  <div class="rounded bg-white p-6">
    <template v-if="record.table === 'articles'">
      <h1 class="text-xl font-bold">{{ record.data.title }}</h1>
      <p class="my-4">{{ record.data.published ? '公開中' : '下書き' }}</p>
      <p class="whitespace-pre-wrap break-words">{{ record.data.content }}</p>
    </template>
    <template v-else-if="record.table === 'ramens'">
      <RamenCard :ramen="record.data" />
      <p>営業時間・定休日の補足 {{ normalizeHoursNote(record.data.hours_note) || '未設定' }}</p>
      <p>開店日 {{ record.data.date_open || '未設定' }}</p>
      <p>最終確認日 {{ formatVerifiedAt(record.data.verified_at) || '未設定' }}</p>
      <p class="break-all">{{ record.data.url }}</p>
    </template>
    <NuxtLink class="action mt-6" :to="`/admin/${$route.params.section}/${record.data.id}/edit`">編集</NuxtLink>
  </div>
</template>
