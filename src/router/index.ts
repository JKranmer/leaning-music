import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import basePage from '@/views/base/basePage.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: basePage,
      children: [
        {
          path: '',
          name: 'home',
          component: HomeView,
        },
        {
          // as telas de jogo carregam sob demanda (trazem o Tone.js)
          path: '/chords',
          name: 'chords',
          component: () => import('@/views/ChordsView.vue'),
        },
        {
          path: '/sequency_notes',
          name: 'sequency_notes',
          component: () => import('@/views/SequencyNotesView.vue'),
        },
        {
          path: '/sobre',
          name: 'sobre',
          component: () => import('@/views/AboutView.vue'),
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: { name: 'home' },
    },
  ],
});

export default router;
