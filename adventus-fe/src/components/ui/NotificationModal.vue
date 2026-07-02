<template>
  <TransitionRoot :show="show" as="template">
    <Dialog class="relative z-50" @close="$emit('close')">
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
          <DialogPanel class="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <div class="flex flex-col items-center text-center">
              <div
                :class="
                  cn(
                    'flex h-12 w-12 items-center justify-center rounded-full',
                    type === 'success' && 'bg-green-100',
                    type === 'info' && 'bg-blue-100',
                    type === 'warning' && 'bg-amber-100',
                  )
                "
              >
                <CheckCircleIcon v-if="type === 'success'" class="h-6 w-6 text-green-600" />
                <InformationCircleIcon v-else-if="type === 'info'" class="h-6 w-6 text-blue-600" />
                <ExclamationTriangleIcon v-else class="h-6 w-6 text-amber-600" />
              </div>

              <DialogTitle class="mt-4 text-lg font-semibold text-gray-900">
                {{ title }}
              </DialogTitle>

              <p v-if="message" class="mt-2 text-sm text-gray-500">
                {{ message }}
              </p>

              <Button class="mt-6 w-full" @click="$emit('confirm')">
                {{ confirmLabel }}
              </Button>
            </div>
          </DialogPanel>
        </TransitionChild>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionRoot,
  TransitionChild,
} from '@headlessui/vue'
import { CheckCircleIcon, InformationCircleIcon, ExclamationTriangleIcon } from '@heroicons/vue/24/outline'
import Button from '@/components/ui/Button.vue'
import { cn } from '@/utils/cn'

withDefaults(
  defineProps<{
    show: boolean
    type?: 'success' | 'info' | 'warning'
    title: string
    message?: string
    confirmLabel?: string
  }>(),
  {
    type: 'success',
    message: undefined,
    confirmLabel: 'OK',
  },
)

defineEmits<{
  (e: 'close'): void
  (e: 'confirm'): void
}>()
</script>
