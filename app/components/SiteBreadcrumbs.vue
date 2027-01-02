<script setup lang="ts">
export interface BreadcrumbItem {
  label: string
  to?: string
}

defineProps<{
  items: readonly BreadcrumbItem[]
}>()
</script>

<template>
  <nav aria-label="パンくずリスト" class="mb-6 text-xs tracking-[0.04em] text-editorial-muted sm:text-[13px]">
    <ol class="flex flex-wrap items-center gap-x-2 gap-y-1">
      <li
        v-for="(item, index) in items"
        :key="`${item.label}-${index}`"
        class="inline-flex min-w-0 items-center gap-2"
      >
        <span
          v-if="index > 0"
          aria-hidden="true"
          class="text-editorial-border-strong"
        >/</span>
        <NuxtLink
          v-if="item.to && index < items.length - 1"
          :to="item.to"
          class="transition-colors hover:text-editorial-brown hover:underline hover:underline-offset-4"
        >
          {{ item.label }}
        </NuxtLink>
        <span
          v-else
          aria-current="page"
          class="break-words font-medium text-editorial-ink"
        >
          {{ item.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>
