import assert from 'node:assert/strict'
import { after, beforeEach, test } from 'node:test'
import { createServer } from 'vite'
import MockAdapter from 'axios-mock-adapter'
import axios from 'axios'

const server = await createServer({
  configFile: false, envDir: false, server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true }
})
const api = await server.ssrLoadModule('/src/api/functions.js')
const { ENDPOINTS } = await server.ssrLoadModule('/src/api/urls.js')
const client = new MockAdapter(api.apiClient)
const auth = new MockAdapter(axios)
const storage = new Map()
globalThis.window = { location: { origin: 'https://app.example.org' } }
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key)
} })

beforeEach(() => {
  storage.clear()
  client.reset()
  auth.reset()
  api.setTokens({ access: 'old', refresh: 'refresh' })
})
after(async () => {
  client.restore()
  auth.restore()
  await server.close()
})

test('page and private filter preserve total and aggregate counts', async () => {
  client.onGet(ENDPOINTS.FLOORPLANS).reply(200, {
    count: 21, results: [{ id: 7, name: 'Kitchen', is_public: false }],
    stats: { shared: 0, categories: { kitchen: 15 } }
  })
  const result = await api.fetchFloorplans({ visibility: 'private', sort: 'edited', page: 2, stats: true })
  assert.deepEqual(client.history.get[0].params, {
    page: 2, page_size: 20, summary: true, stats: true, ordering: '-updated_at,-id', is_public: false
  })
  assert.equal(result.total, 21)
  assert.equal(result.categories.kitchen, 15)
  assert.equal(result.projects[0].isPublic, false)
})

test('a copy includes the saved scene but never inherits sharing or identity', async () => {
  const scene = { floorplan: { walls: [] }, items: [{ name: 'Chair' }] }
  client.onGet(ENDPOINTS.FLOORPLAN_BY_ID(7)).reply(200, {
    id: 7, name: 'Original', category: 'office', scene_data: scene,
    thumbnail_url: '/preview.webp', is_public: true, share_token: 'old-link'
  })
  client.onPost(ENDPOINTS.FLOORPLANS).reply(201, { id: 8, name: 'Alternative' })
  const copy = await api.duplicateFloorplan(7, 'Alternative')
  assert.equal(copy.id, 8)
  assert.deepEqual(JSON.parse(client.history.post[0].data), {
    name: 'Alternative', category: 'office', scene_data: scene,
    thumbnail_url: '/preview.webp', is_public: false
  })
})

test('a missing scene cannot create an empty copy', async () => {
  client.onGet(ENDPOINTS.FLOORPLAN_BY_ID(7)).reply(200, { id: 7 })
  await assert.rejects(api.duplicateFloorplan(7, 'Alternative'), /Missing saved layout/)
  assert.equal(client.history.post.length, 0)
})

test('rejects external destinations before attaching credentials', async () => {
  await assert.rejects(api.apiClient.get('https://example.org/'), /Unexpected API destination/)
  assert.equal(client.history.length, 0)
})

test('Google sign-in sends the credential without a stale bearer token', async () => {
  client.onPost(ENDPOINTS.AUTH_GOOGLE).reply(200, { data: { tokens: { access: 'new' }, user: { id: 2 } } })
  await api.loginWithGoogle('credential')
  assert.equal(client.history.post[0].headers.Authorization, undefined)
  assert.deepEqual(JSON.parse(client.history.post[0].data), { credential: 'credential' })
})

test('a late refresh cannot restore a signed-out session', async () => {
  client.onGet(ENDPOINTS.AUTH_ME).reply(401)
  auth.onPost(ENDPOINTS.AUTH_TOKEN_REFRESH).reply(() => {
    api.clearTokens()
    return [200, { access: 'new', refresh: 'rotated' }]
  })
  await assert.rejects(api.fetchCurrentUser(), /Session changed/)
  assert.equal(api.getAccessToken(), null)
  assert.equal(api.getRefreshToken(), null)
})

test('simultaneous requests share one token rotation', async () => {
  client.onGet(ENDPOINTS.AUTH_ME).reply(({ headers }) =>
    headers.Authorization === 'Bearer new' ? [200, { id: 9 }] : [401])
  auth.onPost(ENDPOINTS.AUTH_TOKEN_REFRESH).reply(200, { access: 'new', refresh: 'rotated' })
  const users = await Promise.all([api.fetchCurrentUser(), api.fetchCurrentUser()])
  assert.equal(auth.history.post.length, 1)
  assert.deepEqual(users.map((user) => user.id), [9, 9])
})
