import type { TicketPriority, TicketCategory, TicketStatus } from '@/constants/enums'
import type { IAgent } from './agentInterface'
import type { IComment } from './commentInterface'

export interface ITicket {
  id: string
  title: string
  description: string
  priority: TicketPriority
  category: TicketCategory
  requesterName: string
  status: TicketStatus
  assignedAgentId: string | null
  assignedAgent: IAgent | null
  comments: IComment[]
  createdAt: string
  updatedAt: string
}

export interface ICreateTicket {
  title: string
  description: string
  priority: TicketPriority
  category: TicketCategory
  requesterName: string
}

export interface IUpdateTicketStatus {
  status: TicketStatus
}

export interface IAssignAgent {
  agentId: string | null
}

export interface ITicketFilters {
  status?: TicketStatus
  priority?: TicketPriority
}
