<script setup lang="ts">
import { isPreviewMode } from '~~/shared/utils/preview'
import { resolveSupabaseClientConfig } from '~~/shared/utils/supabaseClient'

useNoIndexSeo('管理者ログイン | ラーメンイキタイ')
const config = useRuntimeConfig().public
const preview = computed(() => isPreviewMode(config.previewMode))
const hasSupabaseConfig = computed(() => Boolean(resolveSupabaseClientConfig({
  supabaseUrl: config.supabaseUrl,
  supabaseKey: config.supabaseKey,
  previewMode: config.previewMode,
})))
const disabled = computed(() => preview.value || !hasSupabaseConfig.value)
const email = ref('')
const password = ref('')
const failed = ref(false)
const busy = ref(false)

async function login() {
  if (disabled.value) return
  busy.value = true
  failed.value = false
  try {
    const supabase = await getSupabaseClient()
    if (!supabase) return
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.value, password: password.value,
    })
    if (error || data.user?.app_metadata.ramen_admin !== true) {
      if (data.session) await supabase.auth.signOut({ scope: 'local' })
      failed.value = true
      return
    }
    await navigateTo('/admin/ramen')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section v-if="preview" class="mx-auto grid max-w-sm gap-4 rounded bg-white p-6">
    <h1 class="text-xl font-bold">管理者ログイン</h1>
    <p role="status" class="text-amber-900">
      Preview 環境では本番データ保護のため、ログインおよび管理画面は無効です。DB・Auth・Storage の検証はローカル Supabase 環境で行ってください。
    </p>
    <NuxtLink to="/ramen" class="action text-center">トップへ戻る</NuxtLink>
  </section>
  <form v-else class="mx-auto grid max-w-sm gap-4 rounded bg-white p-6" @submit.prevent="login">
    <h1 class="text-xl font-bold">管理者ログイン</h1>
    <p v-if="!hasSupabaseConfig" role="alert" class="text-red-700">
      Supabase の接続設定が見つかりません。環境変数を確認してください。
    </p>
    <label>メールアドレス<input v-model="email" class="w-full" type="email" autocomplete="username" required :disabled="disabled"></label>
    <label>パスワード<input v-model="password" class="w-full" type="password" autocomplete="current-password" required :disabled="disabled"></label>
    <p v-if="failed" class="text-red-700" role="alert">ログインできません。入力内容と管理者権限をご確認ください。</p>
    <button class="action" :disabled="busy || disabled">ログイン</button>
  </form>
</template>
