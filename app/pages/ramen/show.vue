<script setup lang="ts">
const id = useRoute().query.id
if (typeof id !== 'string' || !/^\d+$/.test(id)) throw createError({ statusCode: 404 })
await navigateTo(`/detail/ramen-${id}.html`, { redirectCode: 301 })
</script>

<template>
  <div />
</template>
