import { createRouter, createWebHistory } from 'vue-router'
import Products from './Products.vue'

const routes = [
  {
    path: '/',
    redirect: (to) => ({
      path: '/products',
      query: to.query,
    }),
  },
  {
    path: '/products',
    component: Products,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
