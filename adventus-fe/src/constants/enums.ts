export const TicketPriority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
} as const

export type TicketPriority = (typeof TicketPriority)[keyof typeof TicketPriority]

export const TicketCategory = {
  IT: 'IT',
  HR: 'HR',
  FACILITIES: 'FACILITIES',
} as const

export type TicketCategory = (typeof TicketCategory)[keyof typeof TicketCategory]

export const TicketStatus = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
} as const

export type TicketStatus = (typeof TicketStatus)[keyof typeof TicketStatus]

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
}

export const CATEGORY_LABELS: Record<TicketCategory, string> = {
  IT: 'IT',
  HR: 'HR',
  FACILITIES: 'Facilities',
}

export const STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
}

export const PRIORITY_COLORS: Record<TicketPriority, string> = {
  LOW: 'bg-gray-100 text-gray-700',
  MEDIUM: 'bg-blue-100 text-blue-700',
  HIGH: 'bg-orange-100 text-orange-700',
  CRITICAL: 'bg-red-100 text-red-700',
}

export const STATUS_COLORS: Record<TicketStatus, string> = {
  OPEN: 'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-amber-100 text-amber-700',
  RESOLVED: 'bg-emerald-100 text-emerald-700',
}

export const CATEGORY_COLORS: Record<TicketCategory, string> = {
  IT: 'bg-purple-100 text-purple-700',
  HR: 'bg-pink-100 text-pink-700',
  FACILITIES: 'bg-teal-100 text-teal-700',
}
