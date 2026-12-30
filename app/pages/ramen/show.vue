<script setup lang="ts">
const id = requireRecordId(useRoute().query.id)
await navigateTo(`/detail/ramen-${id}.html`, { redirectCode: 301 })
</script>

<template>
  <div />
</template>
