import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/HomeView.vue'),
    },
    {
      path: '/person/:id',
      name: 'person',
      component: () => import('../views/PersonDetailView.vue'),
    },
    {
      path: '/add',
      name: 'add',
      component: () => import('../views/AddPersonView.vue'),
    },
    {
      path: '/edit/:id',
      name: 'edit',
      component: () => import('../views/EditPersonView.vue'),
    },
  ],
})

export default router
