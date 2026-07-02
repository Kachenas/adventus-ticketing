import { storeToRefs } from 'pinia'
import { useAgentStore } from '@/stores/agentStore'

export function useAgent() {
  const store = useAgentStore()
  const { items, loading, error } = storeToRefs(store)

  return {
    // Store state
    agents: items,
    loading,
    error,
    // Actions
    fetchAll: store.fetchAll,
  }
}
