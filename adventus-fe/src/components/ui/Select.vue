<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-gray-700">{{ label }}</label>
    <select
      :id="id"
      :value="modelValue"
      :disabled="disabled"
      :class="
        cn(
          'mt-1 block w-full rounded-lg border px-3 py-2 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500',
          errorMessage ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-blue-500',
          disabled && 'bg-gray-50 text-gray-500',
        )
      "
      @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    >
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <slot />
    </select>
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script setup lang="ts">
import { cn } from '@/utils/cn'

defineProps<{
  modelValue: string
  label?: string
  id?: string
  placeholder?: string
  disabled?: boolean
  errorMessage?: string
}>()

defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()
</script>
