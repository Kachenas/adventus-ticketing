<template>
  <div
    :class="
      cn(
        'rounded-full flex items-center justify-center font-bold shrink-0',
        size === 'sm' && 'w-6 h-6 text-xs',
        size === 'md' && 'w-8 h-8 text-xs',
        avatarColor,
      )
    "
  >
    {{ initials }}
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/utils/cn'
import { getInitials, getAvatarColor } from '@/utils/initials'

const props = withDefaults(
  defineProps<{
    name: string
    size?: 'sm' | 'md'
  }>(),
  {
    size: 'md',
  },
)

const initials = computed(() => getInitials(props.name))
const avatarColor = computed(() => getAvatarColor(props.name))
</script>
