# Skill: Vue Components

## SFC Structure

All components use `<script setup lang="ts">`. Template comes first. Style blocks are avoided — use Tailwind utility classes inline.

```vue
<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold text-gray-900">Page Title</h1>
    <!-- Content styled with Tailwind utilities -->
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useEntity } from '@/composables/useEntity'
import type { IEntity } from '@/types/entityInterface'

// Props & Emits
const props = defineProps<{
  entity?: IEntity | null
  submitLabel?: string
}>()

const emit = defineEmits<{
  (e: 'submit', payload: IEntity): void
  (e: 'close'): void
}>()

// Composable usage
const { items, loading, error, fetchAll } = useEntity()

// Local state
const showDialog = ref(false)

// Lifecycle
onMounted(() => {
  loadData()
})

// Methods
async function loadData() {
  try {
    await fetchAll()
  } catch (err) {
    console.error(err)
  }
}
</script>
```

## Props

- Use **type-only** `defineProps<{ ... }>()` — no runtime validation
- Optional props use `?` in the interface
- For prop defaults, use `withDefaults()` only when needed

```ts
const props = defineProps<{
  product?: IProduct | null
  submitLabel?: string
}>()
```

## Emits

- Use **type-only** `defineEmits<{ ... }>()`
- Event names are camelCase verbs: `submit`, `close`, `cancel`, `update`

```ts
const emit = defineEmits<{
  (e: 'submit', product: IProduct): void
  (e: 'close'): void
  (e: 'cancel'): void
}>()
```

## Component Organization by Domain

Components are grouped by domain feature inside `src/components/`:

```
components/
├── ui/              # Shared UI primitives
├── domains/         # Domain-specific components
```

## Shared UI Primitives (`components/ui/`)

Build a small set of reusable primitives styled with Tailwind. These wrap native elements or Headless UI components:

```
ui/
├── Button.vue       # <button> with variant/size props
├── Input.vue        # <input> with label, error, and help text
├── Select.vue       # Headless UI Listbox wrapper
├── Dialog.vue       # Headless UI Dialog wrapper
├── Badge.vue        # Status badge (colored pill)
├── Toast.vue        # Notification toast
└── Spinner.vue      # Loading spinner
```

## Notifications Pattern

Use `vue-sonner` for user feedback:

```ts
import { toast } from 'vue-sonner'

// Success
toast.success('Product created successfully')

// Error
toast.error(getErrorMessage(err))
```

## Dialog Pattern (Headless UI)

Use `@headlessui/vue` Dialog for modals:

```vue
<template>
  <TransitionRoot :show="open" as="template">
    <Dialog class="relative z-50" @close="$emit('close')">
      <TransitionChild
        enter="duration-300 ease-out"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="duration-200 ease-in"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-black/25 backdrop-blur-sm" />
      </TransitionChild>

      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4">
          <TransitionChild
            enter="duration-300 ease-out"
            enter-from="opacity-0 scale-95"
            enter-to="opacity-100 scale-100"
            leave="duration-200 ease-in"
            leave-from="opacity-100 scale-100"
            leave-to="opacity-0 scale-95"
          >
            <DialogPanel class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <DialogTitle class="text-lg font-semibold text-gray-900">
                {{ title }}
              </DialogTitle>
              <slot />
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import {
  Dialog, DialogPanel, DialogTitle,
  TransitionRoot, TransitionChild,
} from '@headlessui/vue'

defineProps<{
  open: boolean
  title: string
}>()

defineEmits<{
  (e: 'close'): void
}>()
</script>
```

## Form Components

Form components receive an entity via props and emit on submit:

```vue
<script setup lang="ts">
const props = defineProps<{
  entity?: IEntity | null
  submitLabel?: string
}>()
const emit = defineEmits<{
  (e: 'submit', entity: IEntity): void
  (e: 'close'): void
}>()

const localEntity = ref<IEntity>({ /* defaults */ })
const errors = ref<Record<string, string>>({})

// Watch prop changes to reset form
watch(
  () => props.entity,
  (newVal) => resetForm(newVal),
  { immediate: true },
)

function validate(): boolean {
  errors.value = {}
  if (!localEntity.value.title) errors.value.title = 'Required field'
  return Object.keys(errors.value).length === 0
}

function onSubmit() {
  if (!validate()) return
  emit('submit', { ...localEntity.value })
}
</script>
```

## View Components (Pages)

Views live in `src/views/` with the `*View.vue` suffix. They:
1. Import composables for state and actions
2. Fetch data in `onMounted`
3. Orchestrate child components
4. Handle dialogs and toasts

## Icons

Use Heroicons (`@heroicons/vue`):

```vue
<script setup lang="ts">
import { PlusIcon, TrashIcon, PencilSquareIcon } from '@heroicons/vue/24/outline'
import { ShieldCheckIcon } from '@heroicons/vue/24/solid'
</script>

<template>
  <PlusIcon class="h-5 w-5" />
  <TrashIcon class="h-5 w-5 text-red-500" />
</template>
```
