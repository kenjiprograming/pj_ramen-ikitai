<script setup lang="ts">
import type { AdminRecord, Section } from '~/utils/admin'

const props = defineProps<{ section: typeof sections[Section], record?: AdminRecord }>()
const { $supabase } = useNuxtApp()
const section = useRoute().params.section
const { table, title } = props.section
const record = props.record
const ramen = record && 'taste' in record ? record : undefined
const shop = record && 'latlon' in record ? record : undefined
const article = record && 'title' in record ? record : undefined
const oldImage = record && 'image' in record ? record.image : null
const file = ref<File>()
const clearImage = ref(false)
const busy = ref(false)
const error = ref('')
const form = reactive({
  title: article?.title ?? '',
  content: article?.content ?? '',
  published: article?.published ?? false,
  name: ramen?.name ?? shop?.name ?? '',
  address: ramen?.address ?? shop?.address ?? '',
  url: ramen?.url ?? shop?.url ?? '',
  latlon: shop?.latlon ?? '',
  parking: shop?.parking ?? '',
  type: ramen?.type ?? '',
  taste: ramen?.taste ?? '',
  time_open: ramen?.time_open.slice(0, 5) ?? '',
  time_close: ramen?.time_close.slice(0, 5) ?? '',
  time_open_2: ramen?.time_open_2?.slice(0, 5) ?? '',
  time_close_2: ramen?.time_close_2?.slice(0, 5) ?? '',
  date_open: ramen?.date_open ?? '',
  day_close: ramen?.day_close ?? [],
})

function fields(image: string | null): Record<string, unknown> {
  if (table === 'articles') {
    return { title: form.title.trim(), content: form.content, published: form.published }
  }
  const common = {
    name: form.name.trim(), address: form.address.trim(), url: form.url.trim() || null, image,
  }
  if (table === 'shops') {
    return { ...common, latlon: form.latlon.trim(), parking: form.parking || null }
  }
  return {
    ...common, type: form.type, taste: form.taste, day_close: form.day_close,
    time_open: form.time_open, time_close: form.time_close,
    time_open_2: form.time_open_2 || null, time_close_2: form.time_close_2 || null,
    date_open: form.date_open || null,
  }
}

async function save() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    const image = file.value ? await uploadImage($supabase, file.value, table) : clearImage.value ? null : oldImage
    const query = $supabase.from(table)
    const result = record
      ? await query.update(fields(image)).eq('id', record.id).select().single()
      : await query.insert(fields(image)).select().single()
    if (result.error) {
      if (image && image !== oldImage && result.error.code) await removeImage($supabase, image)
      error.value = result.error.code === '23505' ? '同じ店名が登録されています。' : '保存できませんでした。入力内容を確認してください。'
      return
    }
    if (oldImage && oldImage !== image) await removeImage($supabase, oldImage)
    await navigateTo(`/admin/${section}`)
  } catch (failure) {
    error.value = failure instanceof Error ? failure.message : '保存できませんでした。'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <form class="mx-auto max-w-xl rounded bg-white p-6" @submit.prevent="save">
    <h1 class="mb-5 text-xl font-bold">{{ title }}の{{ record ? '編集' : '登録' }}</h1>
    <fieldset :disabled="busy" class="grid gap-4">
      <template v-if="table === 'articles'">
        <label>タイトル<input v-model="form.title" class="w-full" required maxlength="255"></label>
        <label>本文<textarea v-model="form.content" class="w-full" rows="15" required /></label>
        <label><input v-model="form.published" type="checkbox"> 公開する</label>
      </template>
      <template v-else>
        <label>店名<input v-model="form.name" class="w-full" required maxlength="255"></label>
        <label>住所<input v-model="form.address" class="w-full" required></label>
        <label>URL<input v-model="form.url" class="w-full" type="url" pattern="https?://.+" :required="table === 'ramens'"></label>
        <template v-if="table === 'shops'">
          <label>緯度・経度<input v-model="form.latlon" class="w-full" placeholder="34.7153, 137.7636" required></label>
          <label>駐車場<input v-model="form.parking" class="w-full"></label>
        </template>
        <template v-else>
          <label>系統
            <select v-model="form.type" class="w-full" required>
              <option v-for="type in types" :key="type">{{ type }}</option>
            </select>
          </label>
          <label>味
            <select v-model="form.taste" class="w-full" required>
              <option v-for="taste in tastes" :key="taste">{{ taste }}</option>
            </select>
          </label>
          <div class="grid grid-cols-2 gap-3">
            <label>開店<input v-model="form.time_open" class="w-full" type="time" required></label>
            <label>閉店<input v-model="form.time_close" class="w-full" type="time" required></label>
            <label>開店（2枠目）<input v-model="form.time_open_2" class="w-full" type="time" :required="!!form.time_close_2"></label>
            <label>閉店（2枠目）<input v-model="form.time_close_2" class="w-full" type="time" :required="!!form.time_open_2"></label>
          </div>
          <label>開店日<input v-model="form.date_open" class="w-full" type="date"></label>
          <div class="flex flex-wrap gap-3">
            定休日
            <label v-for="day in weekdays" :key="day">
              <input v-model="form.day_close" type="checkbox" :value="day"> {{ day }}
            </label>
          </div>
        </template>
        <img v-if="oldImage" :src="imageUrl(oldImage)" alt="登録済み画像" class="max-w-48">
        <label v-if="oldImage && !file"><input v-model="clearImage" type="checkbox"> 登録済み画像を削除</label>
        <label>画像（JPEG・PNG・WebP、5MB以内）
          <input class="w-full" type="file" accept="image/jpeg,image/png,image/webp"
            @change="file = ($event.target as HTMLInputElement).files?.[0]">
        </label>
      </template>
      <p v-if="error" class="text-red-700" role="alert">{{ error }}</p>
      <button class="action">{{ busy ? '保存中…' : '保存' }}</button>
    </fieldset>
  </form>
</template>
