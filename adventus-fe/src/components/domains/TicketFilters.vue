<template>
  <div class="flex flex-wrap gap-3">
    <select
      :value="statusFilter"
      class="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
      @change="$emit('update:statusFilter', ($event.target as HTMLSelectElement).value || undefined)"
    >
      <option value="">All Statuses</option>
      <option v-for="(label, value) in STATUS_LABELS" :key="value" :value="value">{{ label }}</option>
    </select>
    <select
      :value="priorityFilter"
      class="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
      @change="$emit('update:priorityFilter', ($event.target as HTMLSelectElement).value || undefined)"
    >
      <option value="">All Priorities</option>
      <option v-for="(label, value) in PRIORITY_LABELS" :key="value" :value="value">{{ label }}</option>
    </select>
  </div>
</template>

<script setup lang="ts">
import { STATUS_LABELS, PRIORITY_LABELS } from '@/constants/enums'

defineProps<{
  statusFilter: string
  priorityFilter: string
}>()

defineEmits<{
  (e: 'update:statusFilter', value: string | undefined): void
  (e: 'update:priorityFilter', value: string | undefined): void
}>()
</script>
