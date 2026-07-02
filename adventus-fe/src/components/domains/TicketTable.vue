<template>
  <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
    <table class="w-full text-sm">
      <thead class="bg-gray-50 text-gray-500 text-left">
        <tr>
          <th class="px-4 py-3 font-medium">ID</th>
          <th class="px-4 py-3 font-medium">Requester</th>
          <th class="px-4 py-3 font-medium">Subject</th>
          <th class="px-4 py-3 font-medium">Priority</th>
          <th class="px-4 py-3 font-medium">Status</th>
          <th class="px-4 py-3 font-medium">Agent</th>
          <th class="px-4 py-3 font-medium">Created</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-100">
        <tr
          v-for="ticket in tickets"
          :key="ticket.id"
          class="hover:bg-gray-50 cursor-pointer"
          @click="router.push(`/tickets/${ticket.id}`)"
        >
          <td class="px-4 py-3 font-medium text-blue-600">{{ ticket.id.slice(0, 8) }}</td>
          <td class="px-4 py-3">
            <div class="flex items-center gap-2">
              <Avatar :name="ticket.requesterName" size="sm" />
              {{ ticket.requesterName }}
            </div>
          </td>
          <td class="px-4 py-3 text-gray-700">{{ ticket.title }}</td>
          <td class="px-4 py-3">
            <Badge :label="PRIORITY_LABELS[ticket.priority]" :color-class="PRIORITY_COLORS[ticket.priority]" />
          </td>
          <td class="px-4 py-3">
            <Badge :label="STATUS_LABELS[ticket.status]" :color-class="STATUS_COLORS[ticket.status]" />
          </td>
          <td class="px-4 py-3">
            <div v-if="ticket.assignedAgent" class="flex items-center gap-2">
              <Avatar :name="ticket.assignedAgent.name" size="sm" />
              {{ ticket.assignedAgent.name }}
            </div>
            <span v-else class="text-gray-400">&mdash;</span>
          </td>
          <td class="px-4 py-3 text-gray-500">{{ formatDate(ticket.createdAt) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { ITicket } from '@/types/ticketInterface'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import {
  STATUS_LABELS,
  STATUS_COLORS,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
} from '@/constants/enums'

defineProps<{
  tickets: ITicket[]
}>()

const router = useRouter()

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
</script>
