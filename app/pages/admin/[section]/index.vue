<script setup lang="ts">
import type { AdminRecord } from '~/utils/admin'
import {
  ADMIN_PAGE_SIZE,
  ADMIN_SEARCH_META,
  ARTICLE_PUBLISHED_FILTER_OPTIONS,
  buildAdminListQueryPlan,
  buildAdminListRouteQuery,
  calculateAdminPagination,
  normalizeAdminListFilter,
  parseAdminListRouteQuery,
  type AdminListFilter,
  type ArticlePublishedFilter,
} from '~~/shared/utils/adminList'

definePageMeta({ layout: 'admin', middleware: 'admin', key: route => route.path })
const supabase = await requireSupabase()
const { table, title, detail } = useSection()
const route = useRoute()
const router = useRouter()
const path = route.path.replace(/\/$/, '')
const searchMeta = ADMIN_SEARCH_META[table]

const initialFilter = parseAdminListRouteQuery(table, route.query)
const keywordInput = ref(initialFilter.keyword)
const publishedInput = ref<ArticlePublishedFilter>(initialFilter.published)
const activeFilter = ref<AdminListFilter>(initialFilter)

const rows = ref<AdminRecord[]>([])
const notice = useState('admin-image-notice', () => '')
const error = ref(notice.value)
notice.value = ''
const busy = ref(false)
const loading = ref(false)
const page = ref(0)
const totalCount = ref(0)
let latestRequestId = 0

const hasActiveFilter = computed(() =>
  buildAdminListQueryPlan(table, activeFilter.value, 0, ADMIN_PAGE_SIZE).hasActiveFilter,
)

const canClearInputs = computed(() =>
  hasActiveFilter.value
  || keywordInput.value.trim().length > 0
  || (searchMeta.supportsPublishedFilter && publishedInput.value !== 'all'),
)

const pagination = computed(() =>
  calculateAdminPagination({
    page: page.value,
    pageSize: ADMIN_PAGE_SIZE,
    totalCount: totalCount.value,
    rowCount: rows.value.length,
  }),
)

async function load(index: number) {
  const requestId = ++latestRequestId
  const plan = buildAdminListQueryPlan(table, activeFilter.value, index, ADMIN_PAGE_SIZE)
  loading.value = true
  try {
    let query = supabase
      .from(table)
      .select('*', { count: 'exact' })
      .order('id', { ascending: false })

    if (plan.publishedFilter !== null) {
      query = query.eq('published', plan.publishedFilter)
    }
    for (const orFilter of plan.orFilters) {
      query = query.or(orFilter)
    }

    const { data, count, error: failure } = await query.range(plan.rangeFrom, plan.rangeTo)
    if (requestId !== latestRequestId) return

    if (failure) {
      if (failure.code === 'PGRST103' && plan.page > 0) {
        await load(0)
        return
      }
      error.value = '一覧を取得できませんでした。'
      return
    }

    const fetchedRows = (data ?? []).map(row => ({ table, data: row }) as AdminRecord)
    const nextTotal = count ?? fetchedRows.length
    if (fetchedRows.length === 0 && plan.page > 0 && nextTotal > 0) {
      const lastPage = Math.max(0, Math.ceil(nextTotal / ADMIN_PAGE_SIZE) - 1)
      if (lastPage < plan.page) {
        await load(lastPage)
        return
      }
    }

    page.value = plan.page
    rows.value = fetchedRows
    totalCount.value = nextTotal
  } finally {
    if (requestId === latestRequestId) {
      loading.value = false
    }
  }
}

async function syncRouteQuery(filter: AdminListFilter) {
  const nextQuery = buildAdminListRouteQuery(table, filter)
  const currentQuery = buildAdminListRouteQuery(table, parseAdminListRouteQuery(table, route.query))
  if (nextQuery.q === currentQuery.q && nextQuery.status === currentQuery.status) return
  await router.replace({ query: nextQuery })
}

async function applySearch() {
  error.value = ''
  const nextFilter = normalizeAdminListFilter(table, {
    keyword: keywordInput.value,
    published: publishedInput.value,
  })
  keywordInput.value = nextFilter.keyword
  publishedInput.value = nextFilter.published
  activeFilter.value = nextFilter
  await syncRouteQuery(nextFilter)
  await load(0)
}

async function clearSearch() {
  error.value = ''
  const cleared = normalizeAdminListFilter(table)
  keywordInput.value = cleared.keyword
  publishedInput.value = cleared.published
  activeFilter.value = cleared
  await syncRouteQuery(cleared)
  await load(0)
}

async function goToPage(index: number) {
  error.value = ''
  await load(index)
}

async function remove(record: AdminRecord) {
  const name = record.table === 'articles' ? record.data.title : record.data.name
  if (!confirm(`「${name}」を削除しますか？`)) return
  busy.value = true
  error.value = ''
  try {
    const { data, error: failure } = await supabase.from(table).delete()
      .eq('id', record.data.id).select().single()
    if (failure) {
      error.value = failure.code === '23503' ? '商品が登録されている店舗は削除できません。' : '削除できませんでした。'
      return
    }
    if (table !== 'articles' && data.image && !await removeImage(supabase, data.image)) {
      error.value = `レコードは削除しましたが、画像の削除に失敗しました。Storage を確認してください。 ${data.image}`
    }
    await load(rows.value.length === 1 ? Math.max(0, page.value - 1) : page.value)
  } finally {
    busy.value = false
  }
}

await load(0)
</script>

<template>
  <div>
    <div class="mb-5 flex items-center justify-between">
      <h1 class="text-xl font-bold">{{ title }}一覧</h1>
      <NuxtLink class="action" :to="`${path}/create`">新規登録</NuxtLink>
    </div>

    <form
      class="mb-4 flex flex-wrap items-center gap-3 rounded bg-white p-4"
      @submit.prevent="applySearch"
    >
      <label class="min-w-48 flex-1">
        <span class="sr-only">キーワード検索</span>
        <input
          v-model="keywordInput"
          type="search"
          class="w-full"
          :placeholder="searchMeta.placeholder"
          :disabled="loading"
        >
      </label>
      <label v-if="searchMeta.supportsPublishedFilter" class="flex items-center gap-2 text-sm">
        <span>公開状態</span>
        <select
          v-model="publishedInput"
          :disabled="loading"
          aria-label="公開状態"
          @change="applySearch"
        >
          <option
            v-for="option in ARTICLE_PUBLISHED_FILTER_OPTIONS"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </option>
        </select>
      </label>
      <button type="submit" class="action" :disabled="loading">検索</button>
      <button
        v-if="canClearInputs"
        type="button"
        class="rounded border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50"
        :disabled="loading"
        @click="clearSearch"
      >
        クリア
      </button>
    </form>

    <p v-if="error" role="alert" class="mb-4 text-red-700">{{ error }}</p>

    <p v-if="!error && pagination.totalCount > 0" class="mb-3 text-sm text-gray-600">
      <span v-if="hasActiveFilter">絞り込み結果：</span>
      全 {{ pagination.totalCount }} 件中 {{ pagination.start }}〜{{ pagination.end }} 件を表示
      （{{ pagination.pageNumber }} / {{ pagination.totalPages }} ページ）
    </p>

    <div
      v-if="!rows.length && !loading && !error"
      class="rounded bg-white p-6 text-center text-gray-600"
    >
      <p v-if="hasActiveFilter">条件に一致する{{ title }}はありません。</p>
      <p v-else>登録データはありません。</p>
      <button
        v-if="hasActiveFilter"
        type="button"
        class="mt-3 text-sm underline"
        @click="clearSearch"
      >
        検索・絞り込み条件をクリア
      </button>
    </div>

    <ul v-if="rows.length" class="divide-y divide-gray-200 rounded bg-white">
      <li v-for="record in rows" :key="record.data.id" class="flex flex-wrap items-center gap-3 p-4">
        <img v-if="record.table !== 'articles' && record.data.image" :src="imageUrl(record.data.image)" alt="" class="h-12 w-16 object-cover">
        <div class="min-w-32 flex-1 break-words">
          <div>{{ record.table === 'articles' ? record.data.title : record.data.name }}</div>
          <div v-if="record.table !== 'articles'" class="text-xs text-gray-500">{{ record.data.address }}</div>
        </div>
        <span
          v-if="record.table === 'articles'"
          :class="record.data.published
            ? 'rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800'
            : 'rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700'"
        >
          {{ record.data.published ? '公開中' : '下書き' }}
        </span>
        <NuxtLink v-if="detail" :to="`${path}/${record.data.id}`" class="underline">詳細</NuxtLink>
        <NuxtLink :to="`${path}/${record.data.id}/edit`" class="underline">編集</NuxtLink>
        <button type="button" class="text-red-700" :disabled="busy || loading" @click="remove(record)">削除</button>
      </li>
    </ul>

    <div v-if="pagination.hasPrev || pagination.hasNext" class="mt-5 flex items-center gap-4">
      <button
        v-if="pagination.hasPrev"
        type="button"
        class="underline"
        :disabled="loading || busy"
        @click="goToPage(page - 1)"
      >
        前へ
      </button>
      <span class="text-sm text-gray-600">{{ pagination.pageNumber }} / {{ pagination.totalPages }} ページ</span>
      <button
        v-if="pagination.hasNext"
        type="button"
        class="underline"
        :disabled="loading || busy"
        @click="goToPage(page + 1)"
      >
        次へ
      </button>
    </div>
  </div>
</template>
