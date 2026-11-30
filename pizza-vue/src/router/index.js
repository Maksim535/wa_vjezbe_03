import { createRouter, createWebHistory } from 'vue-router'
import PizzaList from '../components/PizzaList.vue'
import PizzaDetails from '../components/PizzaDetails.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: PizzaList
    },
    {
      path: '/pizze/:naziv',
      name: 'pizza-details',
      component: PizzaDetails
    }
  ]
})

export default router

