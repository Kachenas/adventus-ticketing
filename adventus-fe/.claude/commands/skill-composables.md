# Skill: Composables

## Naming

- File: `src/composables/use<Domain>.ts`
- Export: `export function use<Domain>() { ... }`
- Must start with `use` prefix

## Standard CRUD Composable Template

```ts
// src/composables/useEntity.ts
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useEntityStore } from '@/stores/entityStore'
import type { IEntity } from '@/types/entityInterface'

export function useEntity() {
  const store = useEntityStore()
  const { items, current, loading, error } = storeToRefs(store)

  // Local form state (fresh instance per composable call)
  const entity = ref<IEntity>({
    name: '',
    description: '',
    // ... domain-specific defaults
  })

  // Proxy store actions
  async function fetchAll() {
    return store.fetchAll()
  }

  async function fetchOne(id: string) {
    return store.fetchOne(id)
  }

  async function create(e: IEntity) {
    return store.create(e)
  }

  async function update(id: string, payload: Partial<IEntity>) {
    return store.update(id, payload)
  }

  async function remove(id: string) {
    return store.remove(id)
  }

  function clear() {
    store.clear()
    entity.value = {
      name: '',
      description: '',
      // ... reset to defaults
    }
  }

  return {
    // Store state (reactive refs via storeToRefs)
    items,
    current,
    loading,
    error,

    // Local form state
    entity,

    // Actions
    fetchAll,
    fetchOne,
    create,
    update,
    remove,
    clear,
  }
}
```

## Key Rules

### WARNING: `storeToRefs()` is MANDATORY (CRITICAL)

**This is the most common source of bugs.** When destructuring reactive state from a Pinia store, you MUST use `storeToRefs()`. Without it, the destructured values are plain (non-reactive) copies and the UI will NOT update when the store changes.

```typescript
// CORRECT — reactive, UI updates when store changes
import { storeToRefs } from 'pinia'
const store = useEntityStore()
const { items, current, loading, error } = storeToRefs(store)

// WRONG — non-reactive copies, UI will NOT update
const store = useEntityStore()
const { items, current, loading, error } = store
```

**Note:** Only state (refs/computed) needs `storeToRefs()`. Actions (functions) should be accessed directly from the store: `store.fetchAll`, `store.create`, etc.

### RULE: Return Object Order
Return objects MUST follow this grouping:
1. **Store state** (reactive refs from `storeToRefs`)
2. **Local state** (component-scoped refs)
3. **Actions** (functions)

### RULE: Local Form State
Local form state is a `ref<IEntity>()` with sensible defaults — each composable call gets a fresh instance.

### RULE: Proxy Actions
Composables proxy store actions and may add extra logic (e.g., file handling in `useProduct`).

### RULE: No Lifecycle Hooks
Standard CRUD composables do NOT use lifecycle hooks — they are stateless wrappers. Only specialized composables (e.g., `useInactivityLogout`) use `onMounted`/`onUnmounted`.

## Composable with Computed Properties

For composables needing derived data, add `computed` values:

```ts
export function useIncome() {
  const store = useIncomeStore()
  const { items, current, loading, error } = storeToRefs(store)

  const totalMonthlyIncome = computed(() => {
    return items.value
      .filter((income) => income.isActive)
      .reduce((sum, income) => sum + income.amount, 0)
  })

  return {
    items, current, loading, error,
    totalMonthlyIncome,
    fetchAll: store.fetchAll,
    create: store.create,
  }
}
```

## Composable with File Handling

For entities with file uploads, manage file refs locally:

```ts
export function useProduct() {
  const store = useProductStore()
  const { items, current, loading, error } = storeToRefs(store)

  const product = ref<IProduct>({ /* defaults */ })
  const coverImage = ref<File | null>(null)

  function addCoverImage(file: File | FileList | null) {
    if (!file) { coverImage.value = null; return }
    coverImage.value = file instanceof File ? file : (file[0] ?? null)
  }

  function removeCoverImage() {
    coverImage.value = null
  }

  async function create(p: IProduct) {
    return store.create(p, coverImage.value)
  }

  return {
    items, current, loading, error,
    product, coverImage,
    addCoverImage, removeCoverImage,
    fetchAll, create, update, remove,
  }
}
```

## Utility Composable (No Store)

For shared logic without store involvement:

```ts
export function useSanitize() {
  const sanitize = (dirty: string) => {
    if (!dirty) return ''
    return DOMPurify.sanitize(dirty, {
      ALLOWED_TAGS: ['p', 'br', 'b', 'strong'],
      ALLOWED_ATTR: ['href', 'target', 'class', 'style'],
    })
  }
  return { sanitize }
}
```
