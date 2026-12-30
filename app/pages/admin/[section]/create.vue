<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin', key: route => route.path })
const section = useSection()
</script>

<template>
  <AdminForm :section="section" />
</template>
