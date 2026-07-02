<template>
  <div class="mx-auto max-w-2xl space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Create New Ticket</h1>
      <p class="mt-1 text-sm text-gray-500">Fill out the form below to submit a support ticket.</p>
    </div>

    <Card>
      <TicketForm :submitting="submitting" :server-error="serverError" @submit="handleSubmit" />
    </Card>

    <NotificationModal
      :show="showSuccessModal"
      title="Ticket Created"
      message="Your support ticket has been created successfully."
      @close="handleModalConfirm"
      @confirm="handleModalConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useTicket } from '@/composables/useTicket'
import type { ICreateTicket } from '@/types/ticketInterface'
import TicketForm from '@/components/domains/TicketForm.vue'
import Card from '@/components/ui/Card.vue'
import NotificationModal from '@/components/ui/NotificationModal.vue'
import { getErrorMessage } from '@/utils/errorHandler'

const router = useRouter()
const { create } = useTicket()

const submitting = ref(false)
const serverError = ref<string | null>(null)
const showSuccessModal = ref(false)

async function handleSubmit(data: ICreateTicket) {
  submitting.value = true
  serverError.value = null
  try {
    await create(data)
    showSuccessModal.value = true
  } catch (err: unknown) {
    serverError.value = getErrorMessage(err)
  } finally {
    submitting.value = false
  }
}

function handleModalConfirm() {
  showSuccessModal.value = false
  router.push('/tickets')
}
</script>
