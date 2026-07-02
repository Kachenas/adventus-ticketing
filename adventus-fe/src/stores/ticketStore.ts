import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ITicket, ICreateTicket, IUpdateTicketStatus, IAssignAgent, ITicketFilters } from '@/types/ticketInterface'
import * as ticketService from '@/services/TicketService'
import { getErrorMessage } from '@/utils/errorHandler'

export const useTicketStore = defineStore('ticket', () => {
  const items = ref<ITicket[]>([])
  const current = ref<ITicket | undefined>()
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchAll(filters?: ITicketFilters) {
    loading.value = true
    error.value = null
    try {
      items.value = await ticketService.fetchTickets(filters)
    } catch (err: unknown) {
      error.value = getErrorMessage(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchOne(id: string) {
    loading.value = true
    error.value = null
    try {
      current.value = await ticketService.fetchTicket(id)
    } catch (err: unknown) {
      error.value = getErrorMessage(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  async function create(data: ICreateTicket) {
    loading.value = true
    error.value = null
    try {
      const ticket = await ticketService.createTicket(data)
      items.value.unshift(ticket)
      return ticket
    } catch (err: unknown) {
      error.value = getErrorMessage(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateStatus(id: string, data: IUpdateTicketStatus) {
    error.value = null
    try {
      const ticket = await ticketService.updateTicketStatus(id, data)
      current.value = ticket
      const idx = items.value.findIndex((t) => t.id === id)
      if (idx !== -1) items.value[idx] = ticket
      return ticket
    } catch (err: unknown) {
      error.value = getErrorMessage(err)
      throw err
    }
  }

  async function assignAgent(id: string, data: IAssignAgent) {
    error.value = null
    try {
      const ticket = await ticketService.assignTicketAgent(id, data)
      current.value = ticket
      const idx = items.value.findIndex((t) => t.id === id)
      if (idx !== -1) items.value[idx] = ticket
      return ticket
    } catch (err: unknown) {
      error.value = getErrorMessage(err)
      throw err
    }
  }

  function clear() {
    items.value = []
    current.value = undefined
    error.value = null
  }

  return { items, current, loading, error, fetchAll, fetchOne, create, updateStatus, assignAgent, clear }
})
