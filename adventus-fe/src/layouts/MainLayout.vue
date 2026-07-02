<template>
  <div class="min-h-screen flex bg-gray-50">
    <aside
      class="w-16 lg:w-56 bg-white border-r border-gray-200 flex flex-col items-center lg:items-stretch py-6 px-2 lg:px-4 shrink-0"
    >
      <div class="flex items-center gap-2 mb-8 px-2">
        <div class="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
          <TicketIcon class="w-4 h-4 text-white" />
        </div>
        <span class="hidden lg:block font-bold text-gray-900">Adventus</span>
      </div>
      <nav class="flex-1 space-y-1">
        <router-link
          to="/tickets"
          :class="
            cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-600 transition-all',
              isTicketsActive && 'bg-blue-50 text-blue-600',
              !isTicketsActive && 'hover:bg-gray-50',
            )
          "
        >
          <TicketIcon class="w-5 h-5" />
          <span class="hidden lg:inline">Tickets</span>
        </router-link>
        <router-link
          to="/tickets/new"
          :class="
            cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-600 transition-all',
              $route.path === '/tickets/new' && 'bg-blue-50 text-blue-600',
              $route.path !== '/tickets/new' && 'hover:bg-gray-50',
            )
          "
        >
          <PlusCircleIcon class="w-5 h-5" />
          <span class="hidden lg:inline">New Ticket</span>
        </router-link>
      </nav>
    </aside>
    <div class="flex-1 overflow-y-auto">
      <div class="p-6 lg:p-8">
        <router-view />
      </div>
    </div>
    <Toaster position="top-right" :rich-colors="true" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Toaster } from 'vue-sonner'
import { TicketIcon, PlusCircleIcon } from '@heroicons/vue/24/outline'
import { cn } from '@/utils/cn'

const route = useRoute()

const isTicketsActive = computed(
  () => route.path.startsWith('/tickets') && route.path !== '/tickets/new',
)
</script>
