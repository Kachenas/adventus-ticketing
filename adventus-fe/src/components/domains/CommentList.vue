<template>
  <div class="space-y-5">
    <EmptyState v-if="comments.length === 0" title="No comments yet" message="Be the first to add a comment." />
    <div v-else v-for="entry in annotatedComments" :key="entry.id" class="flex gap-3">
      <Avatar :name="entry.author" size="md" />
      <div class="flex-1">
        <div class="flex items-center gap-2 mb-1">
          <span class="font-semibold text-sm text-gray-800">{{ entry.author }}</span>
          <span class="text-xs text-gray-400">{{ formatDate(entry.createdAt) }}</span>
          <template v-if="entry.statusChange">
            <span
              :class="
                cn(
                  'inline-flex items-center rounded-full px-[10px] py-[2px] text-[11px] font-semibold line-through',
                  STATUS_COLORS[entry.statusChange.from],
                )
              "
            >
              {{ STATUS_LABELS[entry.statusChange.from] }}
            </span>
            <span class="text-xs text-gray-400">&rarr;</span>
            <Badge :label="STATUS_LABELS[entry.statusChange.to]" :color-class="STATUS_COLORS[entry.statusChange.to]" />
          </template>
        </div>
        <div class="bg-gray-50 rounded-lg p-3 text-sm text-gray-700 whitespace-pre-wrap">{{ entry.displayMessage }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { IComment } from '@/types/commentInterface'
import type { TicketStatus } from '@/constants/enums'
import { STATUS_LABELS, STATUS_COLORS } from '@/constants/enums'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { cn } from '@/utils/cn'

const props = defineProps<{
  comments: IComment[]
}>()

const STATUS_TAG_RE = /^\[status:(\w+)(?:>|&gt;)(\w+)\]/

const annotatedComments = computed(() => {
  return props.comments.map((comment) => {
    const match = comment.message.match(STATUS_TAG_RE)
    if (match) {
      return {
        ...comment,
        displayMessage: comment.message.replace(STATUS_TAG_RE, ''),
        statusChange: { from: match[1] as TicketStatus, to: match[2] as TicketStatus },
      }
    }
    return {
      ...comment,
      displayMessage: comment.message,
      statusChange: null as { from: TicketStatus; to: TicketStatus } | null,
    }
  })
})

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>
