import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/pages/Home.vue'
import CreateDeclaration from '@/pages/CreateDeclaration.vue'
import ViewDeclaration from '@/pages/ViewDeclaration.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },
    {
      path: '/create',
      name: 'create',
      component: CreateDeclaration
    },
    {
      path: '/d/:id',
      name: 'view',
      component: ViewDeclaration
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

export default router
