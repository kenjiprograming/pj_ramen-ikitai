<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin', key: route => route.path })
const { table } = useSection()
if (table === 'shops') throw createError({ statusCode: 404 })
const record = await getAdminRecord(table)
</script>

<template>
  <div class="rounded bg-white p-6">
    <template v-if="'title' in record">
      <h1 class="text-xl font-bold">{{ record.title }}</h1>
      <p class="my-4">{{ record.published ? '公開中' : '下書き' }}</p>
      <p class="whitespace-pre-wrap break-words">{{ record.content }}</p>
    </template>
    <template v-else-if="'taste' in record">
      <RamenCard :ramen="record" />
      <p>開店日 {{ record.date_open || '未設定' }}</p>
      <p class="break-all">{{ record.url }}</p>
    </template>
    <NuxtLink class="action mt-6" :to="`/admin/${$route.params.section}/${record.id}/edit`">編集</NuxtLink>
  </div>
</template>
