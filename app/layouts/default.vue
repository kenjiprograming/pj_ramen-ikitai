<template>
  <header class="bg-orange-600 px-5 py-4 text-white">
    <NuxtLink to="/ramen" class="font-bold">ラーメンイキタイ in 浜松</NuxtLink>
  </header>
  <main class="mx-auto min-h-[60vh] max-w-4xl px-5 py-8">
    <slot />
  </main>
  <footer class="space-y-4 bg-amber-900 py-10 text-center text-white">
    <p class="text-xl font-bold">ラーメンイキタイ in 浜松</p>
    <p><a href="/pdf/site-policy.pdf" target="_blank">このサイトについて</a></p>
    <p><a href="/pdf/privacy-policy.pdf" target="_blank">個人情報保護方針</a></p>
  </footer>
</template>
