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
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-none focus:bg-editorial-charcoal focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
    >
      メインコンテンツへスキップ
    </a>

    <div
      v-if="preview"
      role="status"
      class="border-b border-editorial-gold-dark/40 bg-editorial-gold-soft px-4 py-2 text-center text-xs font-medium text-editorial-ink sm:text-sm"
    >
      Preview 環境（本番データベースには接続していません。管理画面・ログインは無効です）
    </div>

    <header class="sticky top-0 z-40 border-b border-editorial-border bg-editorial-canvas/95 backdrop-blur-xs">
      <div class="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
        <NuxtLink
          to="/ramen"
          class="inline-flex w-fit items-baseline gap-2.5 text-editorial-ink transition-colors hover:text-editorial-brown"
        >
          <span class="font-serif text-lg font-medium tracking-[0.1em] sm:text-xl">
            ラーメンイキタイ
          </span>
          <span class="text-[11px] font-medium tracking-[0.14em] text-editorial-brown">
            in 浜松
          </span>
        </NuxtLink>

        <nav aria-label="主要ナビゲーション" class="grid grid-cols-3 border-t border-editorial-border pt-2 sm:flex sm:items-center sm:gap-7 sm:border-t-0 sm:pt-0">
          <NuxtLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            :aria-current="isCurrentPage(link.to) ? 'page' : undefined"
            :class="[
              'inline-flex items-center justify-center border-b-2 px-2 py-1.5 text-center text-sm tracking-[0.08em] transition-colors',
              isNavActive(link)
                ? 'border-editorial-ink font-medium text-editorial-ink'
                : 'border-transparent text-editorial-muted hover:border-editorial-border-strong hover:text-editorial-ink',
            ]"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>
      </div>
    </header>

    <main id="main-content" class="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <slot />
    </main>

    <footer class="mt-16 border-t border-editorial-footer-deep bg-editorial-footer text-[#E5E1DA]">
      <div class="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-14">
        <div class="grid gap-10 sm:grid-cols-[1.5fr_1fr_1fr]">
          <div class="space-y-3">
            <NuxtLink
              to="/ramen"
              class="focus-on-dark inline-flex items-baseline gap-2 font-serif text-lg font-medium tracking-[0.1em] text-white transition-colors hover:text-editorial-gold"
            >
              <span>ラーメンイキタイ in 浜松</span>
            </NuxtLink>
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
                <NuxtLink
                  :to="link.to"
                  class="focus-on-dark text-[#E5E1DA] transition-colors hover:text-white hover:underline hover:underline-offset-4"
                >
                  {{ link.label }}
                </NuxtLink>
              </li>
            </ul>
          </nav>

          <nav aria-label="サイト情報" class="space-y-3">
            <p class="text-[11px] font-medium tracking-[0.14em] text-editorial-gold uppercase">
              Information
            </p>
            <ul class="space-y-2.5 text-sm">
              <li v-for="link in POLICY_LINKS" :key="link.to">
                <NuxtLink
                  :to="link.to"
                  class="focus-on-dark text-[#E5E1DA] transition-colors hover:text-white hover:underline hover:underline-offset-4"
                >
                  {{ link.label }}
                </NuxtLink>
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
