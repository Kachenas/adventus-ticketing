import { post } from '@/composables/useApi'
import type { IComment, ICreateComment } from '@/types/commentInterface'

export async function createComment(ticketId: string, data: ICreateComment): Promise<IComment> {
  return await post<IComment>(`/tickets/${ticketId}/comments`, data)
}
