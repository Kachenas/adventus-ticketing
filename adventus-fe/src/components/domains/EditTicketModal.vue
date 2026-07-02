<template>
  <TransitionRoot :show="show" as="template">
    <Dialog class="relative z-50" @close="handleClose">
      <TransitionChild
        as="template"
        enter="ease-out duration-300"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="ease-in duration-200"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-black/30" aria-hidden="true" />
      </TransitionChild>

      <div class="fixed inset-0 flex items-center justify-center p-4">
        <TransitionChild
          as="template"
          enter="ease-out duration-300"
          enter-from="opacity-0 scale-95"
          enter-to="opacity-100 scale-100"
          leave="ease-in duration-200"
          leave-from="opacity-100 scale-100"
          leave-to="opacity-0 scale-95"
        >
          <DialogPanel class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <DialogTitle class="text-lg font-semibold text-gray-900">Edit Ticket</DialogTitle>

            <form class="mt-4 space-y-4" @submit.prevent="handleSave">
              <Select
                v-model="selectedStatus"
                label="Status"
                :disabled="loading"
              >
                <option v-for="(label, value) in STATUS_LABELS" :key="value" :value="value">
                  {{ label }}
                </option>
              </Select>

              <Select
                v-model="selectedAgentId"
                label="Assigned To"
                :disabled="loading"
              >
                <option value="">Unassigned</option>
                <option v-for="agent in agents" :key="agent.id" :value="agent.id">
                  {{ agent.name }}
                </option>
              </Select>

              <Textarea
                v-model="message"
                label="Comment"
                placeholder="Add a comment..."
                :rows="3"
                :disabled="loading"
                :error-message="showMessageError ? 'Comment is required' : undefined"
              />

              <div class="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <Button variant="secondary" :disabled="loading" @click="handleClose">
                  Cancel
                </Button>
                <Button type="submit" :loading="loading" :disabled="!hasChanges">
                  Save
                </Button>
              </div>
            </form>
          </DialogPanel>
        </TransitionChild>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionRoot,
  TransitionChild,
} from '@headlessui/vue'
import { STATUS_LABELS } from '@/constants/enums'
import type { TicketStatus } from '@/constants/enums'
import type { IAgent } from '@/types/agentInterface'
import Select from '@/components/ui/Select.vue'
import Textarea from '@/components/ui/Textarea.vue'
import Button from '@/components/ui/Button.vue'

const props = withDefaults(
  defineProps<{
    show: boolean
    loading?: boolean
    currentStatus: TicketStatus
    currentAgentId: string | null
    agents: IAgent[]
  }>(),
  {
    loading: false,
  },
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save', payload: { status: TicketStatus; agentId: string | null; agentChanged: boolean; message: string }): void
}>()

const selectedStatus = ref<string>('')
const selectedAgentId = ref<string>('')
const message = ref('')

watch(
  () => props.show,
  (visible) => {
    if (visible) {
      selectedStatus.value = props.currentStatus
      selectedAgentId.value = props.currentAgentId ?? ''
      message.value = ''
    }
  },
)

const hasMessage = computed(() => message.value.trim().length > 0)
const showMessageError = ref(false)

const hasChanges = computed(() => {
  const statusChanged = selectedStatus.value !== props.currentStatus
  const agentChanged = selectedAgentId.value !== (props.currentAgentId ?? '')
  return (statusChanged || agentChanged) && hasMessage.value
})

watch(message, () => {
  if (showMessageError.value && hasMessage.value) {
    showMessageError.value = false
  }
})

function handleClose() {
  if (props.loading) return
  emit('close')
}

function handleSave() {
  if (!hasMessage.value) {
    showMessageError.value = true
    return
  }

  const agentId = selectedAgentId.value || null
  const agentChanged = selectedAgentId.value !== (props.currentAgentId ?? '')

  emit('save', {
    status: selectedStatus.value as TicketStatus,
    agentId,
    agentChanged,
    message: message.value.trim(),
  })
}
</script>
