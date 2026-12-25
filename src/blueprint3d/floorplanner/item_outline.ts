import { contours } from 'd3-contour'
import type { BufferGeometry } from 'three'

// Project once in model space. A small depth buffer hides faces under other
// surfaces and keeps the cost of tracing the silhouette independent of zoom.
export function projectItem(geometry: BufferGeometry) {
  const positions = geometry.getAttribute('position')
  if (!positions?.count) return null
  if (!geometry.boundingBox) geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox!
  const width = max.x - min.x
  const depth = max.z - min.z
  if (!(width > 0 && depth > 0) || !Number.isFinite(width + depth)) return null

  const resolution = 192 / Math.max(width, depth)
  const cols = Math.max(24, Math.round(width * resolution))
  const rows = Math.max(24, Math.round(depth * resolution))
  const heights = new Array<number>(cols * rows).fill(-Infinity)
  const index = geometry.index
  const count = index?.count ?? positions.count
  for (let i = 0; i + 2 < count; i += 3) {
    const a = index ? index.getX(i) : i
    const b = index ? index.getX(i + 1) : i + 1
    const c = index ? index.getX(i + 2) : i + 2
    const x = (positions.getX(a) - min.x) * cols / width
    const z = (positions.getZ(a) - min.z) * rows / depth
    const bx = (positions.getX(b) - min.x) * cols / width - x
    const bz = (positions.getZ(b) - min.z) * rows / depth - z
    const cx = (positions.getX(c) - min.x) * cols / width - x
    const cz = (positions.getZ(c) - min.z) * rows / depth - z
    const area = bx * cz - bz * cx
    if (Math.abs(area) < 1e-8) continue

    // Sample the topmost triangle at each cell center, in either winding.
    const y = positions.getY(a)
    const by = positions.getY(b) - y
    const cy = positions.getY(c) - y
    const left = Math.max(0, Math.ceil(x + Math.min(0, bx, cx) - 0.5))
    const right = Math.min(cols - 1, x + Math.max(0, bx, cx) - 0.5)
    const top = Math.max(0, Math.ceil(z + Math.min(0, bz, cz) - 0.5))
    const bottom = Math.min(rows - 1, z + Math.max(0, bz, cz) - 0.5)
    for (let row = top; row <= bottom; row++) {
      for (let col = left; col <= right; col++) {
        const dx = col + 0.5 - x
        const dz = row + 0.5 - z
        const u = (dx * cz - dz * cx) / area
        const v = (dz * bx - dx * bz) / area
        if (u < -1e-7 || v < -1e-7 || u + v > 1.0000001) continue
        const cell = row * cols + col
        heights[cell] = Math.max(heights[cell], y + by * u + cy * v)
      }
    }
  }

  const outline = contours().size([cols, rows]).smooth(false).contour(heights, min.y).coordinates
  if (!outline.length) return null

  // Height changes reveal steps, backrests and cushions without exposing
  // every triangle edge. Ignore small changes on rounded or sloped surfaces.
  const threshold = (max.y - min.y) * 0.045
  const details: number[] = []
  for (let i = 0; i < heights.length; i++) {
    if (!Number.isFinite(heights[i])) continue
    const x = i % cols
    const z = Math.floor(i / cols)
    if (x && Number.isFinite(heights[i - 1]) && Math.abs(heights[i] - heights[i - 1]) > threshold) {
      details.push(x, z, x, z + 1)
    }
    if (z && Number.isFinite(heights[i - cols]) && Math.abs(heights[i] - heights[i - cols]) > threshold) {
      details.push(x, z, x + 1, z)
    }
  }
  return { cols, rows, outline, details }
}

function buildPaths(geometry: BufferGeometry) {
  const projection = projectItem(geometry)
  const silhouette = new Path2D()
  const lines = new Path2D()
  if (!projection) {
    silhouette.rect(-0.5, -0.5, 1, 1)
    return { silhouette, lines }
  }
  const { cols, rows, outline, details } = projection
  for (const polygon of outline) {
    for (const ring of polygon) {
      silhouette.moveTo(ring[0][0] / cols - 0.5, ring[0][1] / rows - 0.5)
      for (let i = 1; i < ring.length; i++) {
        silhouette.lineTo(ring[i][0] / cols - 0.5, ring[i][1] / rows - 0.5)
      }
      silhouette.closePath()
    }
  }
  for (let i = 0; i < details.length; i += 4) {
    lines.moveTo(details[i] / cols - 0.5, details[i + 1] / rows - 0.5)
    lines.lineTo(details[i + 2] / cols - 0.5, details[i + 3] / rows - 0.5)
  }
  return { silhouette, lines }
}

const cache = new WeakMap<BufferGeometry, ReturnType<typeof buildPaths>>()

export function drawItemOutline(ctx: CanvasRenderingContext2D, geometry: BufferGeometry, width: number, depth: number) {
  let paths = cache.get(geometry)
  if (!paths) {
    paths = buildPaths(geometry)
    cache.set(geometry, paths)
  }
  // Transform the paths instead of the pen so strokes stay legible at any zoom.
  const scale = { a: width, d: depth }
  const shape = new Path2D()
  shape.addPath(paths.silhouette, scale)
  const lines = new Path2D()
  lines.addPath(paths.lines, scale)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.fillStyle = 'rgba(199, 221, 252, 0.58)'
  ctx.fill(shape, 'evenodd')
  ctx.strokeStyle = '#7495bd'
  ctx.lineWidth = 1
  ctx.stroke(lines)
  ctx.strokeStyle = '#355f91'
  ctx.lineWidth = 1.5
  ctx.stroke(shape)
}
