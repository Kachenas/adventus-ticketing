import { get } from '@/composables/useApi'
import type { IAgent } from '@/types/agentInterface'

export async function fetchAgents(): Promise<IAgent[]> {
  return await get<IAgent[]>('/agents')
}
