<script setup lang="ts">
import type { NuxtError } from '#app'
import {
  ERROR_PAGE_HOME_PATH,
  ERROR_PAGE_ROBOTS,
  resolveErrorPage,
} from '~~/shared/utils/errorPage'
import { POLICY_LINKS } from '~~/shared/utils/policy'
import { isPreviewMode } from '~~/shared/utils/preview'

const props = defineProps<{
  error?: NuxtError
}>()

const { previewMode } = useRuntimeConfig().public
const preview = computed(() => isPreviewMode(previewMode))
const content = computed(() => resolveErrorPage(props.error))

useHead(() => ({
  title: content.value.title,
  meta: [
    { name: 'robots', content: ERROR_PAGE_ROBOTS },
  ],
}))

function handleNavigate(event: MouseEvent, path: string) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
    return
  }
  event.preventDefault()
  void clearError({ redirect: path })
}
</script>

<template>
  <div>
    <p v-if="preview" class="bg-amber-100 px-5 py-2 text-center text-sm text-amber-950">
      Preview 環境（本番データベースには接続していません。管理画面・ログインは無効です）
    </p>
    <header class="bg-orange-600 px-5 py-4 text-white">
      <a
        :href="ERROR_PAGE_HOME_PATH"
        class="font-bold"
        @click="handleNavigate($event, ERROR_PAGE_HOME_PATH)"
      >
        ラーメンイキタイ in 浜松
      </a>
    </header>
    <main class="mx-auto min-h-[60vh] max-w-4xl px-5 py-8">
      <section class="mx-auto max-w-xl space-y-6 rounded bg-white p-6 text-center sm:p-8">
        <p class="text-sm font-semibold tracking-wider text-orange-800">
          ERROR {{ content.statusCode }}
        </p>
        <h1 class="text-2xl font-bold">
          {{ content.heading }}
        </h1>
        <p class="leading-7 text-gray-700">
          {{ content.description }}
        </p>
        <div class="pt-2">
          <a
            :href="ERROR_PAGE_HOME_PATH"
            class="action"
            @click="handleNavigate($event, ERROR_PAGE_HOME_PATH)"
          >
            トップへ戻る
          </a>
        </div>
      </section>
    </main>
    <footer class="space-y-4 bg-amber-900 py-10 text-center text-white">
      <p class="text-xl font-bold">ラーメンイキタイ in 浜松</p>
      <nav aria-label="サイト情報" class="space-y-4">
        <p v-for="link in POLICY_LINKS" :key="link.to">
          <a
            :href="link.to"
            class="hover:underline"
            @click="handleNavigate($event, link.to)"
          >
            {{ link.label }}
          </a>
        </p>
      </nav>
    </footer>
  </div>
</template>
