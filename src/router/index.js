import { createRouter, createWebHistory } from 'vue-router'
import Setup from '../views/Setup.vue'
import Standings from '../views/Standings.vue'
import Rounds from '../views/Rounds.vue'

const routes = [
  {
    path: '/',
    name: 'Setup',
    component: Setup
  },
  {
    path: '/standings',
    name: 'Standings',
    component: Standings
  },
  {
    path: '/rounds',
    name: 'Rounds',
    component: Rounds
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router

