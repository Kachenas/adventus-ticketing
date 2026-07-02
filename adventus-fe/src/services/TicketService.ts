import { get, post, patch } from '@/composables/useApi'
import type { ITicket, ICreateTicket, IUpdateTicketStatus, IAssignAgent, ITicketFilters } from '@/types/ticketInterface'

export async function fetchTickets(filters?: ITicketFilters): Promise<ITicket[]> {
  const params = new URLSearchParams()
  if (filters?.status) params.set('status', filters.status)
  if (filters?.priority) params.set('priority', filters.priority)
  const query = params.toString()
  return await get<ITicket[]>(`/tickets${query ? `?${query}` : ''}`)
}

export async function fetchTicket(id: string): Promise<ITicket> {
  return await get<ITicket>(`/tickets/${id}`)
}

export async function createTicket(data: ICreateTicket): Promise<ITicket> {
  return await post<ITicket>('/tickets', data)
}

export async function updateTicketStatus(id: string, data: IUpdateTicketStatus): Promise<ITicket> {
  return await patch<ITicket>(`/tickets/${id}/status`, data)
}

export async function assignTicketAgent(id: string, data: IAssignAgent): Promise<ITicket> {
  return await patch<ITicket>(`/tickets/${id}/assign`, data)
}
