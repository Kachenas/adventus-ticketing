import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { IAgent } from '@/types/agentInterface'
import * as agentService from '@/services/AgentService'
import { getErrorMessage } from '@/utils/errorHandler'

export const useAgentStore = defineStore('agent', () => {
  const items = ref<IAgent[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      items.value = await agentService.fetchAgents()
    } catch (err: unknown) {
      error.value = getErrorMessage(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  return { items, loading, error, fetchAll }
})
