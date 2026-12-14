import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth'
import { notify } from '@kyvg/vue3-notification'

import MainRoutes from './MainRoutes';

export const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    // A link to a heading of a page (the table of contents of a document): wait for the heading to be there (the page
    // is rendered after it is loaded) and bring it to the top, below the app bar (scroll-margin-top of the headings).
    scrollBehavior(to) {
        if (!to.hash) return
        const id = decodeURIComponent(to.hash.slice(1))
        return new Promise((resolve) => {
            const started = Date.now()
            const look = () => {
                const heading = document.getElementById(id)
                if (heading) {
                    heading.scrollIntoView({ block: 'start' })
                    resolve(false)
                } else if (Date.now() - started < 3000) {
                    requestAnimationFrame(look)
                } else {
                    resolve(false)
                }
            }
            look()
        })
    },
    routes: [
        {
            path: '/:pathMatch(.*)*',
            component: () => import('@/views/Error404.vue')
        },
        MainRoutes
    ]
});
router.beforeEach(async (to) => {
  const store = useAuthStore()

  if (!store.authenticated && !to.meta.allowAnonymous) {
    store.login()
    return false
  }

  if (to.meta.requiresRole && !store.user.roles?.includes(to.meta.requiresRole)) {
    notify({ type: 'warning', text: 'You do not have permission to access this page.' })
    return { name: 'Home' }
  }
})
