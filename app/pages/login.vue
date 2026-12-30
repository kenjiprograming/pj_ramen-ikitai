<script setup lang="ts">
useHead({ title: '管理者ログイン | ラーメンイキタイ' })
const { $supabase } = useNuxtApp()
const email = ref('')
const password = ref('')
const failed = ref(false)
const busy = ref(false)

async function login() {
  busy.value = true
  failed.value = false
  try {
    const { data, error } = await $supabase.auth.signInWithPassword({
      email: email.value, password: password.value,
    })
    if (error || data.user?.app_metadata.ramen_admin !== true) {
      if (data.session) await $supabase.auth.signOut({ scope: 'local' })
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
  <form class="mx-auto grid max-w-sm gap-4 rounded bg-white p-6" @submit.prevent="login">
    <h1 class="text-xl font-bold">管理者ログイン</h1>
    <label>メールアドレス<input v-model="email" class="w-full" type="email" autocomplete="username" required></label>
    <label>パスワード<input v-model="password" class="w-full" type="password" autocomplete="current-password" required></label>
    <p v-if="failed" class="text-red-700" role="alert">ログインできません。入力内容と管理者権限をご確認ください。</p>
    <button class="action" :disabled="busy">ログイン</button>
  </form>
</template>
