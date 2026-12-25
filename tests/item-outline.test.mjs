import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'
import { BoxGeometry, BufferGeometry, TorusGeometry } from 'three'

const server = await createServer({
  configFile: false, envDir: false, server: { middlewareMode: true, ws: false, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true }
})
after(() => server.close())
const { projectItem } = await server.ssrLoadModule('/src/blueprint3d/floorplanner/item_outline.ts')
const { buildStairsGeometry } = await server.ssrLoadModule('/src/blueprint3d/items/generators/stairs.ts')

test('top view preserves holes and curved silhouettes for indexed and unindexed meshes', () => {
  const ring = new TorusGeometry(10, 3, 16, 64).rotateX(Math.PI / 2)
  for (const geometry of [ring, ring.toNonIndexed()]) {
    const { outline } = projectItem(geometry)
    assert.equal(outline.length, 1)
    assert.equal(outline[0].length, 2)
    assert.ok(outline[0][0].every(([x, y]) => x + y > 45))
  }
})

test('flat tops hide triangle seams and lower faces', () => {
  const { outline, details } = projectItem(new BoxGeometry(100, 60, 80))
  assert.equal(outline.length, 1)
  assert.equal(details.length, 0)
})

test('each exposed stair riser creates a detail line across the full width', () => {
  const stairs = buildStairsGeometry({ width: 120, totalRun: 240, totalRise: 200, stepCount: 10 })
  const { cols, rows, details } = projectItem(stairs)
  assert.equal(details.length, 9 * cols * 4)
  assert.equal(new Set(details.filter((_, i) => i % 4 === 1)).size, 9)
  assert.equal(cols / rows, 0.5)
})

test('empty and vertical meshes request the fallback footprint', () => {
  assert.equal(projectItem(new BufferGeometry()), null)
  assert.equal(projectItem(new BoxGeometry(50, 60, 0)), null)
})
