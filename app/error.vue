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

const navLinks = [
  { to: ERROR_PAGE_HOME_PATH, label: 'トップ' },
  { to: '/ramen/search', label: '店舗検索' },
  { to: '/article/ramen-list.html', label: 'コラム' },
] as const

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
  <div class="flex min-h-screen flex-col">
    <div
      v-if="preview"
      role="status"
      class="border-b border-amber-300 bg-amber-100 px-4 py-2 text-center text-xs font-medium text-amber-950 sm:text-sm"
    >
      Preview 環境（本番データベースには接続していません。管理画面・ログインは無効です）
    </div>

    <header class="sticky top-0 z-40 border-b border-ramen-border bg-white/95 shadow-[0_1px_6px_rgba(44,26,18,0.05)] backdrop-blur-xs">
      <div class="h-1 bg-gradient-to-r from-orange-700 via-amber-500 to-orange-700" aria-hidden="true" />
      <div class="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <a
          :href="ERROR_PAGE_HOME_PATH"
          class="group inline-flex w-fit items-center gap-2.5 rounded-lg py-0.5 text-stone-900 transition-colors hover:text-orange-800"
          @click="handleNavigate($event, ERROR_PAGE_HOME_PATH)"
        >
          <span
            aria-hidden="true"
            class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-700 text-white shadow-xs transition-transform duration-150 group-hover:scale-105"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-5 w-5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 11h16a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7Z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 18h8M9 7c0-1.2 1-1.6 1-2.8M12 7c0-1.2 1-1.6 1-2.8M15 7c0-1.2 1-1.6 1-2.8" />
            </svg>
          </span>
          <span class="flex flex-col leading-tight">
            <span class="text-base font-bold tracking-tight sm:text-lg">ラーメンイキタイ</span>
            <span class="text-[11px] font-medium text-orange-800">in 浜松</span>
          </span>
        </a>

        <nav aria-label="主要ナビゲーション" class="grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:gap-2">
          <a
            v-for="link in navLinks"
            :key="link.to"
            :href="link.to"
            class="inline-flex items-center justify-center rounded-lg px-3 py-2 text-center text-sm font-semibold text-stone-700 transition-colors hover:bg-orange-50 hover:text-orange-800"
            @click="handleNavigate($event, link.to)"
          >
            {{ link.label }}
          </a>
        </nav>
      </div>
    </header>

    <main id="main-content" class="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-12 sm:px-6">
      <section class="surface-card mx-auto w-full max-w-xl space-y-6 p-7 text-center sm:p-10">
        <div
          aria-hidden="true"
          class="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-800"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-7 w-7">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
          </svg>
        </div>
        <div class="space-y-2">
          <p class="inline-flex rounded-full bg-orange-100 px-3 py-1 text-xs font-bold tracking-wider text-orange-900">
            ERROR {{ content.statusCode }}
          </p>
          <h1 class="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {{ content.heading }}
          </h1>
        </div>
        <p class="text-[15px] leading-7 text-stone-600 sm:text-base">
          {{ content.description }}
        </p>
        <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            :href="ERROR_PAGE_HOME_PATH"
            class="action"
            @click="handleNavigate($event, ERROR_PAGE_HOME_PATH)"
          >
            トップへ戻る
          </a>
          <a
            href="/ramen/search"
            class="action-secondary"
            @click="handleNavigate($event, '/ramen/search')"
          >
            店舗検索へ
          </a>
        </div>
      </section>
    </main>

    <footer class="mt-12 border-t border-orange-950/30 bg-ramen-bark text-stone-200">
      <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
        <div class="grid gap-8 sm:grid-cols-[1.4fr_1fr_1fr]">
          <div class="space-y-3">
            <a
              :href="ERROR_PAGE_HOME_PATH"
              class="focus-on-dark inline-flex items-center gap-2 rounded-md text-lg font-bold tracking-tight text-white hover:text-orange-200"
              @click="handleNavigate($event, ERROR_PAGE_HOME_PATH)"
            >
              ラーメンイキタイ in 浜松
            </a>
            <p class="max-w-sm text-sm leading-relaxed text-stone-300">
              浜松市のラーメン店をエリア・系統・味・営業時間から探せるローカル検索サイトです。
            </p>
          </div>

          <nav aria-label="フッターナビゲーション" class="space-y-2.5">
            <p class="text-xs font-semibold tracking-wider text-orange-200 uppercase">コンテンツ</p>
            <ul class="space-y-2 text-sm">
              <li v-for="link in navLinks" :key="link.to">
                <a
                  :href="link.to"
                  class="focus-on-dark rounded-sm text-stone-200 transition-colors hover:text-white hover:underline"
                  @click="handleNavigate($event, link.to)"
                >
                  {{ link.label }}
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-label="サイト情報" class="space-y-2.5">
            <p class="text-xs font-semibold tracking-wider text-orange-200 uppercase">サイト情報</p>
            <ul class="space-y-2 text-sm">
              <li v-for="link in POLICY_LINKS" :key="link.to">
                <a
                  :href="link.to"
                  class="focus-on-dark rounded-sm text-stone-200 transition-colors hover:text-white hover:underline"
                  @click="handleNavigate($event, link.to)"
                >
                  {{ link.label }}
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div class="mt-8 border-t border-white/10 pt-6 text-xs text-stone-400">
          <p>&copy; ラーメンイキタイ in 浜松</p>
        </div>
      </div>
    </footer>
  </div>
</template>
