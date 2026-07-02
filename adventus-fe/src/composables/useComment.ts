import { ref } from 'vue'
import * as commentService from '@/services/CommentService'
import type { IComment, ICreateComment } from '@/types/commentInterface'
import { getErrorMessage } from '@/utils/errorHandler'

export function useComment() {
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function create(ticketId: string, data: ICreateComment): Promise<IComment> {
    loading.value = true
    error.value = null
    try {
      return await commentService.createComment(ticketId, data)
    } catch (err: unknown) {
      error.value = getErrorMessage(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    // Local state
    loading,
    error,
    // Actions
    create,
  }
}
