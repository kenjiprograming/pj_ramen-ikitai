<script setup lang="ts">
import { POLICY_LINKS } from '~~/shared/utils/policy'
import { isPreviewMode } from '~~/shared/utils/preview'

const route = useRoute()
const { previewMode } = useRuntimeConfig().public
const preview = computed(() => isPreviewMode(previewMode))

const navLinks = [
  { to: '/ramen', label: 'トップ', exact: true },
  { to: '/ramen/search', label: '店舗検索', matchPrefixes: ['/ramen/search', '/detail/'] },
  { to: '/article/ramen-list.html', label: 'コラム', matchPrefixes: ['/article/'] },
] as const

function isNavActive(link: (typeof navLinks)[number]) {
  if ('exact' in link && link.exact) {
    return route.path === link.to
  }
  return 'matchPrefixes' in link && link.matchPrefixes.some(prefix => route.path.startsWith(prefix))
}

function isCurrentPage(path: string) {
  return route.path === path
}
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-orange-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
    >
      メインコンテンツへスキップ
    </a>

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
        <NuxtLink
          to="/ramen"
          class="group inline-flex w-fit items-center gap-2.5 rounded-lg py-0.5 text-stone-900 transition-colors hover:text-orange-800"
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
        </NuxtLink>

        <nav aria-label="主要ナビゲーション" class="grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:gap-2">
          <NuxtLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            :aria-current="isCurrentPage(link.to) ? 'page' : undefined"
            :class="[
              'inline-flex items-center justify-center rounded-lg px-3 py-2 text-center text-sm font-semibold transition-colors',
              isNavActive(link)
                ? 'bg-orange-100 text-orange-900'
                : 'text-stone-700 hover:bg-orange-50 hover:text-orange-800',
            ]"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>
      </div>
    </header>

    <main id="main-content" class="mx-auto w-full max-w-5xl flex-1 px-4 py-7 sm:px-6 sm:py-10">
      <slot />
    </main>

    <footer class="mt-12 border-t border-orange-950/30 bg-ramen-bark text-stone-200">
      <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
        <div class="grid gap-8 sm:grid-cols-[1.4fr_1fr_1fr]">
          <div class="space-y-3">
            <NuxtLink
              to="/ramen"
              class="focus-on-dark inline-flex items-center gap-2 rounded-md text-lg font-bold tracking-tight text-white hover:text-orange-200"
            >
              <span>ラーメンイキタイ in 浜松</span>
            </NuxtLink>
            <p class="max-w-sm text-sm leading-relaxed text-stone-300">
              浜松市のラーメン店をエリア・系統・味・営業時間から探せるローカル検索サイトです。
            </p>
          </div>

          <nav aria-label="フッターナビゲーション" class="space-y-2.5">
            <p class="text-xs font-semibold tracking-wider text-orange-200 uppercase">コンテンツ</p>
            <ul class="space-y-2 text-sm">
              <li v-for="link in navLinks" :key="link.to">
                <NuxtLink
                  :to="link.to"
                  class="focus-on-dark rounded-sm text-stone-200 transition-colors hover:text-white hover:underline"
                >
                  {{ link.label }}
                </NuxtLink>
              </li>
            </ul>
          </nav>

          <nav aria-label="サイト情報" class="space-y-2.5">
            <p class="text-xs font-semibold tracking-wider text-orange-200 uppercase">サイト情報</p>
            <ul class="space-y-2 text-sm">
              <li v-for="link in POLICY_LINKS" :key="link.to">
                <NuxtLink
                  :to="link.to"
                  class="focus-on-dark rounded-sm text-stone-200 transition-colors hover:text-white hover:underline"
                >
                  {{ link.label }}
                </NuxtLink>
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
