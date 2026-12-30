<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin', key: route => route.path })
const section = useSection()
const record = await getAdminRecord(section.table)
</script>

<template>
  <AdminForm :section="section" :record="record" />
</template>
