<template>
  <span :class="cn('inline-flex items-center rounded-full px-[10px] py-[2px] text-[11px] font-semibold', colorClass)">
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { cn } from '@/utils/cn'

defineProps<{
  label: string
  colorClass: string
}>()
</script>
