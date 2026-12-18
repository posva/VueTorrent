import { createPinia, defineStore, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { ref } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

vi.unmock('vue-router')

const useAppStore = defineStore('app', () => ({ isAuthenticated: ref(true) }))
vi.mock('@/stores', () => ({ useAppStore }))

setActivePinia(createPinia())
const appStore = useAppStore()
const { default: router } = await import('./router')

const pages = {
  dashboard: () => import('@/pages/index.vue'),
  settings: () => import('@/pages/settings/[[tab]]/[[subtab]].vue'),
  rss: () => import('@/pages/rss/[[tab]]/[[feedId]].vue'),
  logs: () => import('@/pages/logs.vue'),
  search: () => import('@/pages/search.vue'),
  torrentCreator: () => import('@/pages/torrentCreator.vue'),
  cookies: () => import('@/pages/cookies.vue'),
  torrentDetail: () => import('@/pages/torrent/[hash]/[[tab]].vue'),
  magnet: () => import('@/pages/magnet/[url].vue'),
  login: () => import('@/pages/login.vue'),
}

async function pageAt(url: string) {
  await router.push(url)
  const record = router.currentRoute.value.matched.at(-1)
  const component = record?.components?.default
  const loaded = typeof component === 'function' ? await (component as () => Promise<{ default: unknown }>)() : { default: component }
  return loaded.default
}

beforeEach(async () => {
  appStore.isAuthenticated = true
  await router.replace('/')
})

describe('plugins/router', () => {
  test.each<[string, keyof typeof pages]>([
    ['/', 'dashboard'],
    ['/settings', 'settings'],
    ['/settings/vuetorrent/general', 'settings'],
    ['/rss', 'rss'],
    ['/rss/feeds/my-feed', 'rss'],
    ['/logs', 'logs'],
    ['/search', 'search'],
    ['/torrentCreator', 'torrentCreator'],
    ['/cookies', 'cookies'],
    ['/torrent/abc123', 'torrentDetail'],
    ['/torrent/abc123/files', 'torrentDetail'],
    ['/magnet/magnet%3A%3Fxt%3Durn', 'magnet'],
    ['/download=magnet%3A%3Fxt%3Durn', 'magnet'],
    ['/login', 'login'],
  ])('%s shows the %s page', async (url, page) => {
    expect(await pageAt(url)).toBe((await pages[page]()).default)
    expect(router.currentRoute.value.fullPath).toBe(url)
  })

  test('an unknown URL redirects to the dashboard', async () => {
    await router.push('/settings')
    expect(await pageAt('/does/not/exist')).toBe((await pages.dashboard()).default)
    expect(router.currentRoute.value.fullPath).toBe('/')
  })

  test.each<[RouteLocationRaw, string]>([
    [{ name: 'dashboard' }, '#/'],
    [{ name: 'settings' }, '#/settings'],
    [{ name: 'settings', params: { tab: 'enhancedEdition' } }, '#/settings/enhancedEdition'],
    [{ name: 'settings', params: { tab: 'vuetorrent', subtab: 'general' } }, '#/settings/vuetorrent/general'],
    [{ name: 'rssArticles', params: { tab: 'feeds' } }, '#/rss/feeds'],
    [{ name: 'rssArticles', params: { tab: 'feeds', feedId: 'my-feed' } }, '#/rss/feeds/my-feed'],
    [{ name: 'logs' }, '#/logs'],
    [{ name: 'searchEngine' }, '#/search'],
    [{ name: 'torrentCreator' }, '#/torrentCreator'],
    [{ name: 'cookiesManager' }, '#/cookies'],
    [{ name: 'torrentDetail', params: { hash: 'abc123' } }, '#/torrent/abc123'],
    [{ name: 'torrentDetail', params: { hash: 'abc123', tab: 'files' } }, '#/torrent/abc123/files'],
    [{ name: 'login', query: { redirect: '/logs' } }, '#/login?redirect=/logs'],
  ])('link %o has href %s', (location, href) => {
    expect(router.resolve(location).href).toBe(href)
  })

  test('sends a visitor who is not logged in to the login page', async () => {
    appStore.isAuthenticated = false
    expect(await pageAt('/logs')).toBe((await pages.login()).default)
    expect(router.currentRoute.value.path).toBe('/login')
  })

  test('lets a visitor who is not logged in open the login page', async () => {
    await router.push('/login')
    appStore.isAuthenticated = false
    await router.push('/settings')
    await router.push('/login?username=a')
    expect(router.currentRoute.value.fullPath).toBe('/login?username=a')
  })
})
