import { z } from 'zod'
import { TicketPriority, TicketCategory } from '@/constants/enums'

export const createTicketSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(150, 'Title must be at most 150 characters'),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(5000, 'Description must be at most 5000 characters'),
  priority: z.enum(
    [TicketPriority.LOW, TicketPriority.MEDIUM, TicketPriority.HIGH, TicketPriority.CRITICAL],
    { message: 'Please select a priority' },
  ),
  category: z.enum([TicketCategory.IT, TicketCategory.HR, TicketCategory.FACILITIES], {
    message: 'Please select a category',
  }),
  requesterName: z
    .string()
    .min(1, 'Your name is required')
    .max(100, 'Name must be at most 100 characters'),
})

export type CreateTicketForm = z.infer<typeof createTicketSchema>
