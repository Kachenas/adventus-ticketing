<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <ErrorAlert v-if="serverError" :message="serverError" />

    <Input
      v-model="form.requesterName"
      label="Your Name"
      id="requesterName"
      placeholder="Enter your name"
      :error-message="errors.requesterName"
    />

    <Input
      v-model="form.title"
      label="Title"
      id="title"
      placeholder="Brief summary of the issue"
      :error-message="errors.title"
    />

    <Textarea
      v-model="form.description"
      label="Description"
      id="description"
      placeholder="Describe the issue in detail"
      :rows="5"
      :error-message="errors.description"
    />

    <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <Select
        v-model="form.priority"
        label="Priority"
        id="priority"
        placeholder="Select priority"
        :error-message="errors.priority"
      >
        <option v-for="(label, value) in PRIORITY_LABELS" :key="value" :value="value">{{ label }}</option>
      </Select>

      <Select
        v-model="form.category"
        label="Category"
        id="category"
        placeholder="Select category"
        :error-message="errors.category"
      >
        <option v-for="(label, value) in CATEGORY_LABELS" :key="value" :value="value">{{ label }}</option>
      </Select>
    </div>

    <div class="flex justify-end">
      <Button type="submit" :loading="submitting" :disabled="submitting">
        Create Ticket
      </Button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { createTicketSchema } from '@/schemas/ticketSchema'
import { PRIORITY_LABELS, CATEGORY_LABELS } from '@/constants/enums'
import Input from '@/components/ui/Input.vue'
import Textarea from '@/components/ui/Textarea.vue'
import Select from '@/components/ui/Select.vue'
import Button from '@/components/ui/Button.vue'
import ErrorAlert from '@/components/ui/ErrorAlert.vue'

const emit = defineEmits<{
  (e: 'submit', data: { title: string; description: string; priority: string; category: string; requesterName: string }): void
}>()

defineProps<{
  submitting?: boolean
  serverError?: string | null
}>()

const form = reactive({
  title: '',
  description: '',
  priority: '',
  category: '',
  requesterName: '',
})

const errors = reactive<Record<string, string | undefined>>({})

function clearErrors() {
  Object.keys(errors).forEach((key) => {
    errors[key] = undefined
  })
}

function handleSubmit() {
  clearErrors()
  const result = createTicketSchema.safeParse(form)
  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = issue.path[0] as string
      if (!errors[field]) {
        errors[field] = issue.message
      }
    }
    return
  }
  emit('submit', result.data)
}
</script>
