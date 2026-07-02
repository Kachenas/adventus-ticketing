<template>
  <div class="space-y-4">
    <router-link to="/tickets" class="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600">
      <ArrowLeftIcon class="w-4 h-4" />
      Back to Tickets
    </router-link>

    <LoadingSpinner v-if="loading" message="Loading ticket..." />
    <ErrorAlert v-else-if="error" :message="error" />
    <template v-else-if="current">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Conversation column -->
        <div class="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 class="text-lg font-bold text-gray-900 mb-5">{{ current.title }}</h2>

          <!-- Description as first message -->
          <div class="space-y-5">
            <div class="flex gap-3">
              <Avatar :name="current.requesterName" size="md" />
              <div class="flex-1">
                <div class="flex items-center gap-2 mb-1">
                  <span class="font-semibold text-sm text-gray-800">{{ current.requesterName }}</span>
                  <span class="text-xs text-gray-400">{{ formatDate(current.createdAt) }}</span>
                  <Badge label="Open" :color-class="STATUS_COLORS['OPEN']" />
                </div>
                <div class="bg-gray-50 rounded-lg p-3 text-sm text-gray-700 whitespace-pre-wrap">{{ current.description }}</div>
              </div>
            </div>

            <!-- Comments thread -->
            <CommentList :comments="current.comments" />
          </div>

          <!-- Reply box -->
          <div class="mt-6 border-t border-gray-100 pt-4">
            <CommentForm :submitting="commentLoading" :server-error="commentError" @submit="handleCommentSubmit" />
          </div>
        </div>

        <!-- Metadata sidebar -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 h-fit">
          <h3 class="font-semibold text-gray-800 mb-4 text-sm">Ticket Details</h3>
          <div class="space-y-4 text-sm">
            <div>
              <span class="text-gray-400 block mb-1">Ticket ID</span>
              <span class="font-medium text-gray-800">{{ current.id.slice(0, 8) }}</span>
            </div>
            <div>
              <span class="text-gray-400 block mb-1">Priority</span>
              <Badge :label="PRIORITY_LABELS[current.priority]" :color-class="PRIORITY_COLORS[current.priority]" />
            </div>
            <div>
              <span class="text-gray-400 block mb-1">Status</span>
              <Badge :label="STATUS_LABELS[current.status]" :color-class="STATUS_COLORS[current.status]" />
            </div>
            <div>
              <span class="text-gray-400 block mb-1">Assigned To</span>
              <div v-if="current.assignedAgent" class="flex items-center gap-2">
                <Avatar :name="current.assignedAgent.name" size="sm" />
                <span class="font-medium text-gray-800">{{ current.assignedAgent.name }}</span>
              </div>
              <span v-else class="text-gray-500">Unassigned</span>
            </div>
            <div>
              <span class="text-gray-400 block mb-1">Category</span>
              <span class="font-medium text-gray-800">{{ CATEGORY_LABELS[current.category] }}</span>
            </div>
            <div>
              <span class="text-gray-400 block mb-1">Created</span>
              <span class="font-medium text-gray-800">{{ formatDate(current.createdAt) }}</span>
            </div>
          </div>
          <div class="mt-5 border-t border-gray-100 pt-4">
            <Button class="w-full" @click="showEditModal = true">Edit Ticket</Button>
          </div>
        </div>
      </div>

      <EditTicketModal
        :show="showEditModal"
        :loading="editSaving"
        :current-status="current.status"
        :current-agent-id="current.assignedAgentId"
        :agents="agents"
        @close="handleEditModalClose"
        @save="handleEditSave"
      />
    </template>

    <NotificationModal
      :show="showNotification"
      :title="notificationTitle"
      :message="notificationMessage"
      @close="handleNotificationClose"
      @confirm="handleNotificationClose"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeftIcon } from '@heroicons/vue/24/outline'
import { useTicket } from '@/composables/useTicket'
import { useAgent } from '@/composables/useAgent'
import { useComment } from '@/composables/useComment'
import type { TicketStatus } from '@/constants/enums'
import { STATUS_LABELS, STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS, CATEGORY_LABELS } from '@/constants/enums'
import CommentList from '@/components/domains/CommentList.vue'
import CommentForm from '@/components/domains/CommentForm.vue'
import EditTicketModal from '@/components/domains/EditTicketModal.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import Button from '@/components/ui/Button.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import ErrorAlert from '@/components/ui/ErrorAlert.vue'
import NotificationModal from '@/components/ui/NotificationModal.vue'
import { getErrorMessage } from '@/utils/errorHandler'

const route = useRoute()
const ticketId = route.params.id as string

const { current, loading, error, fetchOne, updateStatus, assignAgent } = useTicket()
const { agents, fetchAll: fetchAgents } = useAgent()
const { loading: commentLoading, error: commentError, create: createComment } = useComment()

const showEditModal = ref(false)
const editSaving = ref(false)
const showNotification = ref(false)
const notificationTitle = ref('')
const notificationMessage = ref('')

function showSuccess(title: string, message: string) {
  notificationTitle.value = title
  notificationMessage.value = message
  showNotification.value = true
}

function handleNotificationClose() {
  showNotification.value = false
}

function handleEditModalClose() {
  if (editSaving.value) return
  showEditModal.value = false
}

async function handleEditSave(payload: {
  status: TicketStatus
  agentId: string | null
  agentChanged: boolean
  message: string
}) {
  editSaving.value = true
  try {
    const oldStatus = current.value?.status
    const statusChanged = payload.status !== oldStatus

    if (statusChanged) {
      await updateStatus(ticketId, { status: payload.status })
    }

    if (payload.agentChanged) {
      await assignAgent(ticketId, { agentId: payload.agentId })
    }

    const author = payload.agentId
      ? (agents.value.find((a) => a.id === payload.agentId)?.name ?? 'System')
      : (current.value?.assignedAgent?.name ?? 'System')

    let commentMessage = payload.message
    if (statusChanged) {
      commentMessage = `[status:${oldStatus}>${payload.status}]${commentMessage}`
    }
    await createComment(ticketId, { author, message: commentMessage })

    await fetchOne(ticketId)
    showEditModal.value = false
    showSuccess('Ticket Updated', 'The ticket has been updated successfully.')
  } catch (err: unknown) {
    showSuccess('Error', getErrorMessage(err))
  } finally {
    editSaving.value = false
  }
}

async function handleCommentSubmit(data: { message: string }) {
  try {
    const author = current.value?.requesterName ?? 'System'
    await createComment(ticketId, { author, message: data.message })
    showSuccess('Comment Added', 'Your comment has been added to the ticket.')
    await fetchOne(ticketId)
  } catch {
    // error is handled by useComment
  }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

onMounted(() => {
  fetchOne(ticketId)
  fetchAgents()
})
</script>
