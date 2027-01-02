<script setup lang="ts">
useNoIndexSeo('管理画面 | ラーメンイキタイ')

async function logout() {
  const supabase = await getSupabaseClient()
  if (supabase) await supabase.auth.signOut({ scope: 'local' })
  await navigateTo('/login')
}
</script>

<template>
  <div>
    <nav class="flex flex-wrap gap-5 bg-amber-900 p-4 text-white">
      <NuxtLink v-for="(section, key) in sections" :key="key" :to="`/admin/${key}`" active-class="underline">
        {{ section.title }}
      </NuxtLink>
      <NuxtLink to="/ramen">公開サイト</NuxtLink>
      <button class="ml-auto" @click="logout">ログアウト</button>
    </nav>
    <main class="mx-auto max-w-4xl px-4 py-8">
      <slot />
    </main>
  </div>
</template>
