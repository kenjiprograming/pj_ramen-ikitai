<script setup lang="ts">
const { policyLinks } = useRuntimeConfig().public
</script>

<template>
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
