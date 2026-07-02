import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '@/layouts/MainLayout.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: MainLayout,
      children: [
        {
          path: '',
          redirect: '/tickets',
        },
        {
          path: 'tickets',
          name: 'ticket-list',
          component: () => import('@/views/TicketListView.vue'),
        },
        {
          path: 'tickets/new',
          name: 'ticket-create',
          component: () => import('@/views/TicketCreateView.vue'),
        },
        {
          path: 'tickets/:id',
          name: 'ticket-detail',
          component: () => import('@/views/TicketDetailView.vue'),
        },
      ],
    },
  ],
})

export default router
