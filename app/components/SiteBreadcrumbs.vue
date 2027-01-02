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
  <nav aria-label="パンくずリスト" class="mb-5 text-sm text-stone-600">
    <ol class="flex flex-wrap items-center gap-x-1.5 gap-y-1">
      <li
        v-for="(item, index) in items"
        :key="`${item.label}-${index}`"
        class="inline-flex min-w-0 items-center gap-1.5"
      >
        <svg
          v-if="index > 0"
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          class="h-4 w-4 shrink-0 text-stone-400"
        >
          <path
            fill-rule="evenodd"
            d="M7.21 14.77a.75.75 0 0 1 .02-1.06L11.168 10 7.23 6.29a.75.75 0 1 1 1.04-1.08l4.5 4.25a.75.75 0 0 1 0 1.08l-4.5 4.25a.75.75 0 0 1-1.06-.02Z"
            clip-rule="evenodd"
          />
        </svg>
        <NuxtLink
          v-if="item.to && index < items.length - 1"
          :to="item.to"
          class="rounded-sm transition-colors hover:text-orange-800 hover:underline"
        >
          {{ item.label }}
        </NuxtLink>
        <span
          v-else
          aria-current="page"
          class="break-words font-medium text-stone-900"
        >
          {{ item.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>
