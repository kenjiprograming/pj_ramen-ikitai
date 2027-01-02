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
      class="border-b border-editorial-gold-dark/40 bg-editorial-gold-soft px-4 py-2 text-center text-xs font-medium text-editorial-ink sm:text-sm"
    >
      Preview 環境（本番データベースには接続していません。管理画面・ログインは無効です）
    </div>

    <header class="sticky top-0 z-40 border-b border-editorial-border bg-editorial-canvas/95 backdrop-blur-xs">
      <div class="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
        <a
          :href="ERROR_PAGE_HOME_PATH"
          class="inline-flex w-fit items-baseline gap-2.5 text-editorial-ink transition-colors hover:text-editorial-brown"
          @click="handleNavigate($event, ERROR_PAGE_HOME_PATH)"
        >
          <span class="font-serif text-lg font-medium tracking-[0.1em] sm:text-xl">
            ラーメンイキタイ
          </span>
          <span class="text-[11px] font-medium tracking-[0.14em] text-editorial-brown">
            in 浜松
          </span>
        </a>

        <nav aria-label="主要ナビゲーション" class="grid grid-cols-3 border-t border-editorial-border pt-2 sm:flex sm:items-center sm:gap-7 sm:border-t-0 sm:pt-0">
          <a
            v-for="link in navLinks"
            :key="link.to"
            :href="link.to"
            class="inline-flex items-center justify-center border-b-2 border-transparent px-2 py-1.5 text-center text-sm tracking-[0.08em] text-editorial-muted transition-colors hover:border-editorial-border-strong hover:text-editorial-ink"
            @click="handleNavigate($event, link.to)"
          >
            {{ link.label }}
          </a>
        </nav>
      </div>
    </header>

    <main id="main-content" class="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-12 sm:px-6">
      <section class="surface-card mx-auto w-full max-w-xl space-y-6 p-8 text-center sm:p-12">
        <div class="space-y-3 border-b border-editorial-border pb-6">
          <p class="text-[11px] font-medium tracking-[0.16em] text-editorial-danger uppercase tabular-nums">
            Error {{ content.statusCode }}
          </p>
          <h1 class="font-serif text-2xl font-medium leading-snug tracking-[0.06em] text-editorial-ink sm:text-3xl">
            {{ content.heading }}
          </h1>
        </div>
        <p class="text-[15px] leading-8 text-editorial-muted sm:text-base">
          {{ content.description }}
        </p>
        <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            :href="ERROR_PAGE_HOME_PATH"
            class="action-pill"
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

    <footer class="mt-16 border-t border-editorial-footer-deep bg-editorial-footer text-[#E5E1DA]">
      <div class="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-14">
        <div class="grid gap-10 sm:grid-cols-[1.5fr_1fr_1fr]">
          <div class="space-y-3">
            <a
              :href="ERROR_PAGE_HOME_PATH"
              class="focus-on-dark inline-flex items-baseline gap-2 font-serif text-lg font-medium tracking-[0.1em] text-white transition-colors hover:text-editorial-gold"
              @click="handleNavigate($event, ERROR_PAGE_HOME_PATH)"
            >
              ラーメンイキタイ in 浜松
            </a>
            <p class="max-w-sm text-sm leading-7 text-[#D6D1C9]">
              浜松市のラーメン店をエリア・系統・味・営業時間から探せるローカル検索ガイドです。
            </p>
          </div>

          <nav aria-label="フッターナビゲーション" class="space-y-3">
            <p class="text-[11px] font-medium tracking-[0.14em] text-editorial-gold uppercase">
              Contents
            </p>
            <ul class="space-y-2.5 text-sm">
              <li v-for="link in navLinks" :key="link.to">
                <a
                  :href="link.to"
                  class="focus-on-dark text-[#E5E1DA] transition-colors hover:text-white hover:underline hover:underline-offset-4"
                  @click="handleNavigate($event, link.to)"
                >
                  {{ link.label }}
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-label="サイト情報" class="space-y-3">
            <p class="text-[11px] font-medium tracking-[0.14em] text-editorial-gold uppercase">
              Information
            </p>
            <ul class="space-y-2.5 text-sm">
              <li v-for="link in POLICY_LINKS" :key="link.to">
                <a
                  :href="link.to"
                  class="focus-on-dark text-[#E5E1DA] transition-colors hover:text-white hover:underline hover:underline-offset-4"
                  @click="handleNavigate($event, link.to)"
                >
                  {{ link.label }}
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div class="mt-10 border-t border-white/15 pt-6 text-xs tracking-[0.06em] text-[#BDB7AE]">
          <p>&copy; ラーメンイキタイ in 浜松</p>
        </div>
      </div>
    </footer>
  </div>
</template>
