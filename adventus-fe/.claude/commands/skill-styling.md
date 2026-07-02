# Skill: Styling (Tailwind CSS)

## Framework

- **Tailwind CSS 4** — utility-first, all styling via class attributes
- **Headless UI** (`@headlessui/vue`) — unstyled accessible primitives
- **No `<style>` blocks** unless absolutely necessary (e.g., third-party component overrides)
- **`cn()` utility** — conditional class merging via `clsx` + `tailwind-merge`
- **Prettier plugin** — `prettier-plugin-tailwindcss` for automatic class sorting

## Class Merging Utility

Use `cn()` for conditional and merged Tailwind classes:

```ts
// src/utils/cn.ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

Usage in components:

```vue
<button
  :class="cn(
    'rounded-lg px-4 py-2 font-medium transition-all',
    variant === 'primary' && 'bg-primary text-white shadow-md hover:shadow-lg',
    variant === 'ghost' && 'text-gray-600 hover:bg-gray-100',
    disabled && 'cursor-not-allowed opacity-50',
  )"
>
```

## Common Component Patterns

### Cards

```html
<div class="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
  <h3 class="text-lg font-semibold text-gray-900">Card Title</h3>
  <p class="mt-2 text-sm text-gray-600">Card content</p>
</div>
```

### Buttons

```html
<!-- Primary gradient -->
<button class="rounded-lg bg-gradient-to-r from-primary-400 to-primary px-4 py-2 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg">
  Save
</button>

<!-- Ghost / outlined -->
<button class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition-all hover:border-primary hover:text-primary">
  Cancel
</button>

<!-- Danger -->
<button class="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
  Delete
</button>
```

### Form Inputs

```html
<input
  type="text"
  class="w-full rounded-xl border border-gray-200 bg-orange-50/30 px-4 py-2.5 text-sm outline-none transition-all placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/20"
  placeholder="Enter value"
/>
```

### Status Badges

```html
<span class="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
  completed
</span>
```

### Loading Spinner

```html
<svg class="h-5 w-5 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
</svg>
```

## Responsive Design

Use Tailwind's responsive prefixes:

```html
<!-- Mobile-first grid -->
<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">

<!-- Hidden on mobile -->
<nav class="hidden md:flex items-center gap-4">

<!-- Mobile-only hamburger -->
<button class="md:hidden">

<!-- Responsive text -->
<h1 class="text-xl md:text-2xl lg:text-3xl font-bold">

<!-- Responsive padding -->
<div class="p-4 md:p-6 lg:p-8">
```

## Transitions

Use Vue's `<Transition>` with Tailwind classes:

```vue
<Transition
  enter-active-class="duration-300 ease-out"
  enter-from-class="opacity-0 -translate-y-2"
  enter-to-class="opacity-100 translate-y-0"
  leave-active-class="duration-200 ease-in"
  leave-from-class="opacity-100 translate-y-0"
  leave-to-class="opacity-0 -translate-y-2"
>
  <div v-if="show">...</div>
</Transition>
```

Or use Headless UI's `<TransitionRoot>` / `<TransitionChild>` for dialog/menu animations.

## Avoiding `<style>` Blocks

- **Prefer Tailwind classes** for all styling
- Use `<style>` only for:
  - Third-party component overrides (Quill editor, etc.)
  - Complex CSS animations that can't be expressed as Tailwind keyframes
  - CSS that targets dynamically injected HTML (e.g., `v-html` content)

## Prettier Class Sorting

`prettier-plugin-tailwindcss` automatically sorts Tailwind classes in the recommended order. No manual sorting needed — just run `npm run format`.
