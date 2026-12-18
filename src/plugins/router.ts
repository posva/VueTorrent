import { storeToRefs } from 'pinia'
import { createWebHashHistory } from 'vue-router'
import { handleHotUpdate, resolver } from 'vue-router/auto-resolver'
import { experimental_createRouter } from 'vue-router/experimental'
import { useAppStore } from '@/stores'

const router = experimental_createRouter({
  history: createWebHashHistory(process.env.BASE_URL),
  resolver,
})

if (import.meta.hot) {
  handleHotUpdate(router)
}

router.beforeResolve(to => {
  const { isAuthenticated } = storeToRefs(useAppStore())
  const isPublic = to.meta.public === true

  if (!isPublic && !isAuthenticated.value) {
    return { name: 'login', query: { redirect: [location.hash.slice(1)] } }
  }
})

declare module 'vue-router' {
  interface TypesConfig {
    Router: typeof router
  }
}

export default router
