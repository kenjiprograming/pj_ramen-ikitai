<script setup lang="ts">
import type { AdminRecord, Section } from '~/utils/admin'

const props = defineProps<{ section: Section, record?: AdminRecord }>()
const sectionSlug = useRoute().params.section
const { table, title, image: imageSettings, duplicateMessage } = props.section
const record = props.record
const oldImage = record && record.table !== 'articles' ? record.data.image : null
const file = ref<File>()
const clearImage = ref(false)
const busy = ref(false)
const error = ref('')
const notice = useState('admin-image-notice', () => '')

function initialForm() {
  if (table === 'articles') {
    const article = record?.table === 'articles' ? record.data : undefined
    return {
      table, title: article?.title ?? '', content: article?.content ?? '',
      published: article?.published ?? false,
    }
  }
  const shop = record?.table === 'shops' ? record.data : undefined
  const ramen = record?.table === 'ramens' ? record.data : undefined
  const common = {
    name: ramen?.name ?? shop?.name ?? '',
    address: ramen?.address ?? shop?.address ?? '',
    url: ramen?.url ?? shop?.url ?? '',
  }
  if (table === 'shops') {
    return { table, ...common, latlon: shop?.latlon ?? '', parking: shop?.parking ?? '' }
  }
  return {
    table, ...common, type: ramen?.type ?? '', taste: ramen?.taste ?? '',
    time_open: ramen?.time_open.slice(0, 5) ?? '',
    time_close: ramen?.time_close.slice(0, 5) ?? '',
    time_open_2: ramen?.time_open_2?.slice(0, 5) ?? '',
    time_close_2: ramen?.time_close_2?.slice(0, 5) ?? '',
    date_open: ramen?.date_open ?? '',
    day_close: [...(ramen?.day_close ?? [])],
  }
}

const form = reactive(initialForm())

function fields(): Record<string, unknown> {
  if (form.table === 'articles') {
    if (!form.title.trim() || !form.content.trim()) throw new Error('タイトルと本文を入力してください。')
    return { title: form.title.trim(), content: form.content, published: form.published }
  }
  const common = {
    name: form.name.trim(), address: form.address.trim(), url: form.url.trim() || null,
  }
  if (!common.name || !common.address) throw new Error('店名と住所を入力してください。')
  if (form.table === 'shops') {
    if (!form.latlon.trim()) throw new Error('緯度・経度を入力してください。')
    return { ...common, latlon: form.latlon.trim(), parking: form.parking.trim() || null }
  }
  if (!common.url || !form.type || !form.taste || !form.time_open || !form.time_close) {
    throw new Error('URL、系統、味、営業時間を入力してください。')
  }
  if (!!form.time_open_2 !== !!form.time_close_2) throw new Error('2枠目の開店・閉店時刻を入力してください。')
  return {
    ...common, type: form.type, taste: form.taste, day_close: form.day_close,
    time_open: form.time_open, time_close: form.time_close,
    time_open_2: form.time_open_2 || null, time_close_2: form.time_close_2 || null,
    date_open: form.date_open || null,
  }
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const selected = input.files?.[0]
  if (selected && !isValidImageFile(selected)) {
    file.value = undefined
    input.value = ''
    error.value = imageError
    return
  }
  error.value = ''
  file.value = selected
  if (selected) clearImage.value = false
}

async function save() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    const values = fields()
    const supabase = await requireSupabase()
    let image = clearImage.value ? null : oldImage
    if (imageSettings) {
      if (file.value) image = await uploadImage(supabase, file.value, imageSettings)
      values.image = image
    }
    const query = supabase.from(table)
    const result = record
      ? await query.update(values).eq('id', record.data.id).select().single()
      : await query.insert(values).select().single()
    if (result.error) {
      error.value = result.error.code === '23505' && duplicateMessage
        ? duplicateMessage : '保存できませんでした。入力内容を確認してください。'
      if (image && image !== oldImage && result.error.code && !await removeImage(supabase, image)) {
        error.value += ` 新しい画像を削除できませんでした。Storage を確認してください。 ${image}`
      }
      return
    }
    if (oldImage && oldImage !== image && !await removeImage(supabase, oldImage)) {
      notice.value = `保存しましたが、旧画像を削除できませんでした。Storage を確認してください。 ${oldImage}`
    }
    await navigateTo(`/admin/${sectionSlug}`)
  } catch (failure) {
    if (isNuxtError(failure) && failure.fatal) throw failure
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
      <template v-if="form.table === 'articles'">
        <label>タイトル<input v-model="form.title" class="w-full" required maxlength="255"></label>
        <label>本文<textarea v-model="form.content" class="w-full" rows="15" required /></label>
        <label><input v-model="form.published" type="checkbox"> 公開する</label>
      </template>
      <template v-else>
        <label>店名<input v-model="form.name" class="w-full" required maxlength="255"></label>
        <label>住所<input v-model="form.address" class="w-full" required></label>
        <label>URL<input v-model="form.url" class="w-full" type="url" pattern="https?://.+" :required="form.table === 'ramens'"></label>
        <template v-if="form.table === 'shops'">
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
          <input
            class="w-full" type="file" accept="image/jpeg,image/png,image/webp"
            @change="onFileChange"
          >
        </label>
      </template>
      <p v-if="error" class="text-red-700" role="alert">{{ error }}</p>
      <button class="action">{{ busy ? '保存中…' : '保存' }}</button>
    </fieldset>
  </form>
</template>
