import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useTicketStore } from '@/stores/ticketStore'
import type { ITicketFilters } from '@/types/ticketInterface'

export function useTicket() {
  const store = useTicketStore()
  const { items, current, loading, error } = storeToRefs(store)

  const filters = ref<ITicketFilters>({})

  async function fetchAll() {
    return store.fetchAll(filters.value)
  }

  async function fetchOne(id: string) {
    return store.fetchOne(id)
  }

  return {
    // Store state
    items,
    current,
    loading,
    error,
    // Local state
    filters,
    // Actions
    fetchAll,
    fetchOne,
    create: store.create,
    updateStatus: store.updateStatus,
    assignAgent: store.assignAgent,
    clear: store.clear,
  }
}
