<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h1 class="text-2xl font-bold text-gray-900">Tickets</h1>
      <router-link to="/tickets/new">
        <Button>New Ticket</Button>
      </router-link>
    </div>

    <TicketFilters
      :status-filter="filters.status || ''"
      :priority-filter="filters.priority || ''"
      @update:status-filter="handleStatusFilter"
      @update:priority-filter="handlePriorityFilter"
    />

    <LoadingSpinner v-if="loading" message="Loading tickets..." />
    <ErrorAlert v-else-if="error" :message="error" />
    <EmptyState
      v-else-if="items.length === 0"
      title="No tickets found"
      message="Create your first ticket to get started."
    >
      <template #action>
        <router-link to="/tickets/new">
          <Button>Create Ticket</Button>
        </router-link>
      </template>
    </EmptyState>
    <TicketTable v-else :tickets="items" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useTicket } from '@/composables/useTicket'
import type { TicketStatus, TicketPriority } from '@/constants/enums'
import TicketTable from '@/components/domains/TicketTable.vue'
import TicketFilters from '@/components/domains/TicketFilters.vue'
import Button from '@/components/ui/Button.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import ErrorAlert from '@/components/ui/ErrorAlert.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const { items, loading, error, filters, fetchAll } = useTicket()

function handleStatusFilter(value: string | undefined) {
  filters.value.status = (value || undefined) as TicketStatus | undefined
}

function handlePriorityFilter(value: string | undefined) {
  filters.value.priority = (value || undefined) as TicketPriority | undefined
}

watch(filters, () => {
  fetchAll()
}, { deep: true })

onMounted(() => {
  fetchAll()
})
</script>
