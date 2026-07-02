<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <ErrorAlert v-if="serverError" :message="serverError" />
    <div>
      <label for="comment-message" class="block text-sm font-medium text-gray-700">Message</label>
      <textarea
        id="comment-message"
        v-model="form.message"
        placeholder="Write a reply..."
        class="mt-1 w-full border border-gray-200 rounded-lg p-3 text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-blue-500"
      ></textarea>
      <p v-if="errors.message" class="mt-1 text-sm text-red-600">{{ errors.message }}</p>
    </div>
    <div class="flex justify-end">
      <Button type="submit" :loading="submitting" :disabled="submitting">
        Send Reply
      </Button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { createCommentSchema } from '@/schemas/commentSchema'
import Button from '@/components/ui/Button.vue'
import ErrorAlert from '@/components/ui/ErrorAlert.vue'

const emit = defineEmits<{
  (e: 'submit', data: { message: string }): void
}>()

defineProps<{
  submitting?: boolean
  serverError?: string | null
}>()

const form = reactive({
  message: '',
})

const errors = reactive<Record<string, string | undefined>>({})

function clearErrors() {
  Object.keys(errors).forEach((key) => {
    errors[key] = undefined
  })
}

function handleSubmit() {
  clearErrors()
  const result = createCommentSchema.safeParse(form)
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
