<script setup lang="ts">
import { isPreviewMode } from '~~/shared/utils/preview'

const { policyLinks, previewMode } = useRuntimeConfig().public
const preview = computed(() => isPreviewMode(previewMode))
</script>

<template>
  <p v-if="preview" class="bg-amber-100 px-5 py-2 text-center text-sm text-amber-950">
    Preview 環境（本番データベースには接続していません。管理画面・ログインは無効です）
  </p>
  <header class="bg-orange-600 px-5 py-4 text-white">
    <NuxtLink to="/ramen" class="font-bold">ラーメンイキタイ in 浜松</NuxtLink>
  </header>
  <main class="mx-auto min-h-[60vh] max-w-4xl px-5 py-8">
    <slot />
  </main>
  <footer class="space-y-4 bg-amber-900 py-10 text-center text-white">
    <p class="text-xl font-bold">ラーメンイキタイ in 浜松</p>
    <p v-for="link in policyLinks" :key="link.href">
      <a :href="link.href" target="_blank">{{ link.label }}</a>
    </p>
  </footer>
</template>
