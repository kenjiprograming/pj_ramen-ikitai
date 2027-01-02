<script setup lang="ts">
import type { AdminRecord, Section } from '~/utils/admin'
import {
  ARTICLE_ALLOWED_TAG_GUIDES,
  isAllowedArticleHref,
  sanitizeArticleHtml,
} from '~~/shared/utils/articleSanitize'
import { normalizeHoursNote, normalizeVerifiedAt } from '~~/shared/utils/ramenInfo'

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
const articleTab = ref<'edit' | 'preview'>('edit')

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
    hours_note: ramen?.hours_note ?? '',
    verified_at: ramen?.verified_at ?? '',
  }
}

const form = reactive(initialForm())

const previewHtml = computed(() =>
  form.table === 'articles' ? sanitizeArticleHtml(form.content) : '',
)

function onPreviewClick(event: MouseEvent) {
  const target = event.target as HTMLElement | null
  const anchor = target?.closest('a')
  if (!anchor) return
  event.preventDefault()
  const href = anchor.getAttribute('href')
  if (href && isAllowedArticleHref(href)) {
    window.open(href, '_blank', 'noopener,noreferrer')
  }
}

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
  const rawVerifiedAt = form.verified_at.trim()
  const verifiedAt = rawVerifiedAt ? normalizeVerifiedAt(rawVerifiedAt) : null
  if (rawVerifiedAt && !verifiedAt) {
    throw new Error('最終確認日は YYYY-MM-DD 形式で入力してください。')
  }
  return {
    ...common, type: form.type, taste: form.taste, day_close: form.day_close,
    time_open: form.time_open, time_close: form.time_close,
    time_open_2: form.time_open_2 || null, time_close_2: form.time_close_2 || null,
    date_open: form.date_open || null,
    hours_note: normalizeHoursNote(form.hours_note),
    verified_at: verifiedAt,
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
  <form
    :class="['mx-auto rounded bg-white p-6', form.table === 'articles' ? 'max-w-3xl' : 'max-w-xl']"
    @submit.prevent="save"
  >
    <h1 class="mb-5 text-xl font-bold">{{ title }}の{{ record ? '編集' : '登録' }}</h1>
    <fieldset :disabled="busy" class="grid gap-4">
      <template v-if="form.table === 'articles'">
        <label>タイトル<input v-model="form.title" class="w-full" required maxlength="255"></label>
        <div class="grid gap-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label for="article-content-input">本文</label>
            <div class="inline-flex rounded border border-gray-300 bg-gray-50 p-0.5 text-sm" role="tablist" aria-label="本文表示切替">
              <button
                type="button"
                role="tab"
                :aria-selected="articleTab === 'edit'"
                :class="articleTab === 'edit'
                  ? 'rounded bg-white px-3 py-1 font-semibold text-gray-900 shadow-xs'
                  : 'px-3 py-1 text-gray-600 hover:text-gray-900'"
                @click="articleTab = 'edit'"
              >
                編集
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="articleTab === 'preview'"
                :class="articleTab === 'preview'
                  ? 'rounded bg-white px-3 py-1 font-semibold text-gray-900 shadow-xs'
                  : 'px-3 py-1 text-gray-600 hover:text-gray-900'"
                @click="articleTab = 'preview'"
              >
                プレビュー
              </button>
            </div>
          </div>

          <textarea
            v-if="articleTab === 'edit'"
            id="article-content-input"
            v-model="form.content"
            class="w-full font-mono text-sm"
            rows="15"
            required
          />

          <div
            v-else
            class="min-h-72 rounded border border-gray-300 bg-gray-50 p-4"
            @click="onPreviewClick"
          >
            <p class="mb-3 text-xs text-gray-500">
              公開画面と同じサニタイズ基準で表示しています（リンクは別タブで開きます）。
            </p>
            <div class="rounded bg-white p-5">
              <h2 v-if="form.title.trim()" class="mb-4 border-b border-gray-200 pb-3 text-2xl font-bold">
                {{ form.title.trim() }}
              </h2>
              <p v-if="!form.content.trim()" class="text-sm text-gray-500">
                本文を入力すると、ここにプレビューが表示されます。
              </p>
              <p v-else-if="!previewHtml.trim()" class="text-sm text-gray-500">
                許可されたタグ・テキストが含まれていないため、プレビュー表示内容はありません。
              </p>
              <!-- previewHtml is sanitized via sanitizeArticleHtml() using the shared allowlist matching server cleanArticle() -->
              <!-- eslint-disable-next-line vue/no-v-html -->
              <div v-else class="article-preview" v-html="previewHtml" />
            </div>
          </div>

          <div class="rounded border border-amber-200 bg-amber-50 p-3 text-xs text-gray-700">
            <p class="font-semibold text-amber-900">本文で利用できる HTML タグ</p>
            <div class="mt-1.5 flex flex-wrap gap-1.5">
              <span
                v-for="guide in ARTICLE_ALLOWED_TAG_GUIDES"
                :key="guide.tag"
                class="rounded bg-white px-1.5 py-0.5 text-gray-800 ring-1 ring-amber-200"
                :title="guide.description"
              >
                <code>&lt;{{ guide.tag }}&gt;</code> {{ guide.label }}
              </span>
            </div>
            <p class="mt-1.5 text-gray-600">
              リンクは <code>&lt;a href="https://..."&gt;</code> の <code>href</code> 属性（<code>http://</code>・<code>https://</code>・相対パス）のみ有効です。上記以外のタグや属性（<code>style</code>・<code>onclick</code>・<code>target</code> 等）は公開時に自動で除去されます。
            </p>
          </div>
        </div>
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
          <div class="flex flex-wrap gap-3">
            定休日
            <label v-for="day in weekdays" :key="day">
              <input v-model="form.day_close" type="checkbox" :value="day"> {{ day }}
            </label>
          </div>
          <label>営業時間・定休日の補足
            <input
              v-model="form.hours_note"
              class="w-full"
              type="text"
              placeholder="例：第2・4木曜定休、土日祝は11:00〜15:00"
            >
          </label>
          <div class="grid grid-cols-2 gap-3">
            <label>開店日<input v-model="form.date_open" class="w-full" type="date"></label>
            <label>最終確認日<input v-model="form.verified_at" class="w-full" type="date"></label>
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

<style scoped>
.article-preview {
  white-space: pre-line;
  overflow-wrap: break-word;
  line-height: 2;
}

.article-preview :deep(h2) {
  margin-top: 1.5rem;
  font-size: 1.25rem;
  font-weight: 700;
}

.article-preview :deep(h3) {
  margin-top: 1.25rem;
  font-size: 1.125rem;
  font-weight: 700;
}

.article-preview :deep(p) {
  margin-top: 0.75rem;
}

.article-preview :deep(p:first-child),
.article-preview :deep(h2:first-child),
.article-preview :deep(h3:first-child) {
  margin-top: 0;
}

.article-preview :deep(a) {
  text-decoration: underline;
}

.article-preview :deep(ul) {
  list-style-type: disc;
  padding-left: 1.5rem;
}

.article-preview :deep(ol) {
  list-style-type: decimal;
  padding-left: 1.5rem;
}

.article-preview :deep(blockquote) {
  border-left: 4px solid #d1d5db;
  padding-left: 1rem;
  color: #4b5563;
}
</style>
