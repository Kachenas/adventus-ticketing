import { z } from 'zod'

export const createCommentSchema = z.object({
  message: z
    .string()
    .min(1, 'Comment message is required')
    .max(5000, 'Message must be at most 5000 characters'),
})

export type CreateCommentForm = z.infer<typeof createCommentSchema>
